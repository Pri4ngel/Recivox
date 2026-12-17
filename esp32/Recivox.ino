#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#include <LiquidCrystal.h>
#include <ESP32Servo.h>

// =============================
// WIFI
// =============================
const char* WIFI_SSID = "SEU_WIFI";
const char* WIFI_PASSWORD = "SUA_SENHA";

// =============================
// MQTT
// =============================
const char* MQTT_SERVER = "broker.hivemq.com";
const int MQTT_PORT = 1883;
const char* DEVICE_ID = "ESP32-001";

String topicTelemetry = String("recivox/") + DEVICE_ID + "/telemetry";
String topicEvent = String("recivox/") + DEVICE_ID + "/event";
String topicCommand = String("recivox/") + DEVICE_ID + "/command";

WiFiClient espClient;
PubSubClient mqttClient(espClient);

// =============================
// LCD 16x2 - modo paralelo
// RS, E, D4, D5, D6, D7
// =============================
LiquidCrystal lcd(13, 14, 27, 26, 25, 33);

// =============================
// HC-SR04
// =============================
const int TRIG_PIN = 5;
const int ECHO_PIN = 18;

// =============================
// BOTAO DE CONFIRMACAO
// GPIO 23 -> botao -> GND
// =============================
const int BOTAO_PIN = 23;

// =============================
// SERVO
// =============================
const int SERVO_PIN = 19;
Servo servo;

const int ANGULO_FECHADA = 0;
const int ANGULO_ABERTA = 90;
const float DISTANCIA_ABRIR = 30.0;
const float DISTANCIA_FECHAR = 35.0;

bool tampaAberta = false;
// Quando true, a tampa foi comandada pelo dashboard e fica nessa posição
// até outro comando do dashboard. Quando false, o sensor controla a tampa.
bool controleManual = false;

// Pontuacao: 1 ponto por ciclo automatico de descarte concluido.
int pontos = 0;
bool pontoDisponivel = false;
bool botaoLiberado = true;
unsigned long ultimaLeituraBotao = 0;
const unsigned long DEBOUNCE_MS = 60;

unsigned long ultimoEnvio = 0;
const unsigned long INTERVALO_TELEMETRIA = 1000;

float medirDistancia() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  long duracao = pulseIn(ECHO_PIN, HIGH, 30000);

  if (duracao == 0) return 999.0;

  return duracao * 0.0343 / 2.0;
}

void mostrarStatus(const String& linha1, const String& linha2) {
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print(linha1);
  lcd.setCursor(0, 1);
  lcd.print(linha2);
}

void conectarWiFi() {
  if (WiFi.status() == WL_CONNECTED) return;

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  Serial.print("Conectando ao Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("Wi-Fi conectado!");
  Serial.print("IP: ");
  Serial.println(WiFi.localIP());
}

void publicarEvento(const char* evento) {
  if (!mqttClient.connected()) return;

  StaticJsonDocument<256> doc;
  doc["device_id"] = DEVICE_ID;
  doc["event"] = evento;
  doc["pontos"] = pontos;
  doc["timestamp"] = millis();

  char payload[256];
  serializeJson(doc, payload);

  mqttClient.publish(topicEvent.c_str(), payload, false);
}

void publicarTelemetria(float distancia) {
  if (!mqttClient.connected()) return;

  StaticJsonDocument<384> doc;
  doc["device_id"] = DEVICE_ID;
  doc["distancia_cm"] = distancia;
  doc["tampa_aberta"] = tampaAberta;
  doc["controle_manual"] = controleManual;
  doc["wifi_rssi"] = WiFi.RSSI();
  doc["uptime_ms"] = millis();
  doc["pontos"] = pontos;

  char payload[384];
  serializeJson(doc, payload);

  mqttClient.publish(topicTelemetry.c_str(), payload, false);

  Serial.print("MQTT telemetry: ");
  Serial.println(payload);
}

void abrirTampa(bool manual = false) {
  if (manual) controleManual = true;

  servo.write(ANGULO_ABERTA);

  bool mudouEstado = !tampaAberta;
  tampaAberta = true;

  // Cada nova abertura libera exatamente 1 ponto.
  // Enquanto a tampa permanecer aberta, o mesmo ciclo não pode pontuar novamente.
  if (mudouEstado) {
    pontoDisponivel = true;
    // Se o botao ja estiver pressionado no momento da abertura,
    // ele nao conta. O usuario precisa soltar e pressionar novamente.
    botaoLiberado = (digitalRead(BOTAO_PIN) == HIGH);
    publicarEvento("tampa_aberta");
  }

  mostrarStatus("Tampa aberta!", pontoDisponivel ? "Aperte o botao" : "Ponto ja usado");

  Serial.println("Tampa aberta.");
  Serial.println(controleManual ? "Modo manual ativo." : "Modo automatico ativo.");
}

void fecharTampa(bool manual = false) {
  // Fechar nunca registra ponto.
  servo.write(ANGULO_FECHADA);

  bool mudouEstado = tampaAberta;
  tampaAberta = false;

  // Comando FECHAR encerra o modo manual e devolve o controle ao sensor.
  if (manual) controleManual = false;

  if (mudouEstado) {
    publicarEvento("tampa_fechada");
  }

  // Ao fechar, o ponto daquela abertura deixa de estar disponível.
  // Só uma nova abertura poderá liberar outro ponto.
  pontoDisponivel = false;

  mostrarStatus("Tampa fechada", "Aguardando...");

  Serial.println("Tampa fechada.");
  Serial.println(controleManual ? "Modo manual ativo." : "Modo automatico ativo.");
}

void verificarBotao() {
  int estadoAtual = digitalRead(BOTAO_PIN);

  if (millis() - ultimaLeituraBotao < DEBOUNCE_MS) return;

  // Primeiro exige que o botao esteja solto. Depois, uma unica
  // pressao registra o ponto e bloqueia novas pontuacoes ate fechar/reabrir.
  if (estadoAtual == HIGH) {
    botaoLiberado = true;
  }

  if (tampaAberta && pontoDisponivel && botaoLiberado && estadoAtual == LOW) {
    pontos++;
    pontoDisponivel = false;
    botaoLiberado = false;

    publicarEvento("ponto_registrado");

    mostrarStatus("+1 ponto!", String("Total: ") + String(pontos));

    Serial.println("==============================");
    Serial.println("PONTO REGISTRADO PELO BOTAO");
    Serial.print("Total de pontos: ");
    Serial.println(pontos);
    Serial.println("==============================");
  }

  ultimaLeituraBotao = millis();
}

void processarComando(char* topic, byte* payload, unsigned int length) {
  String mensagem;

  for (unsigned int i = 0; i < length; i++) {
    mensagem += (char)payload[i];
  }

  Serial.print("Comando MQTT recebido: ");
  Serial.println(mensagem);

  StaticJsonDocument<256> doc;
  DeserializationError erro = deserializeJson(doc, mensagem);

  if (erro) {
    Serial.print("Erro JSON no comando: ");
    Serial.println(erro.c_str());
    return;
  }

  const char* comando = doc["command"] | "";

  if (strcmp(comando, "open") == 0) {
    abrirTampa(true);
    return;
  }

  if (strcmp(comando, "close") == 0) {
    fecharTampa(true);
    return;
  }

  if (strcmp(comando, "sync_points") == 0) {
    int pontosServidor = doc["pontos"] | pontos;
    if (pontosServidor >= pontos) pontos = pontosServidor;

    mostrarStatus("Pontos sincronizados", String("Total: ") + String(pontos));
    Serial.print("Pontos sincronizados: ");
    Serial.println(pontos);
    delay(1200);
    return;
  }

  Serial.print("Comando desconhecido: ");
  Serial.println(comando);
}

void conectarMQTT() {
  while (!mqttClient.connected()) {
    Serial.print("Conectando ao MQTT...");

    String clientId = String(DEVICE_ID) + "-" + String((uint32_t)ESP.getEfuseMac(), HEX);

    if (mqttClient.connect(clientId.c_str())) {
      Serial.println(" conectado!");

      // QoS 1: o broker confirma a entrega da assinatura.
      mqttClient.subscribe(topicCommand.c_str(), 1);
      publicarEvento("mqtt_conectado");

      Serial.print("Inscrito em: ");
      Serial.println(topicCommand);
    } else {
      Serial.print(" falhou. Estado: ");
      Serial.println(mqttClient.state());
      delay(2000);
    }
  }
}

void setup() {
  Serial.begin(115200);

  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(BOTAO_PIN, INPUT_PULLUP);

  servo.setPeriodHertz(50);
  servo.attach(SERVO_PIN, 500, 2400);
  servo.write(ANGULO_FECHADA);

  lcd.begin(16, 2);
  mostrarStatus("Recivox", "Inicializando...");

  conectarWiFi();

  mqttClient.setServer(MQTT_SERVER, MQTT_PORT);
  mqttClient.setCallback(processarComando);
  mqttClient.setBufferSize(512);

  delay(1000);
  mostrarStatus(String("Pontos: ") + String(pontos), "Aproxime-se");
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    conectarWiFi();
  }

  if (!mqttClient.connected()) {
    conectarMQTT();
  }

  mqttClient.loop();
  verificarBotao();

  float distancia = medirDistancia();

  Serial.print("Distancia: ");
  Serial.print(distancia);
  Serial.println(" cm");

  // ==========================================
  // CONTROLE AUTOMATICO PELO HC-SR04
  // ==========================================
  // Só o sensor controla a tampa quando não existe
  // um comando manual ativo vindo do dashboard.
  if (!controleManual) {
    if (!tampaAberta && distancia <= DISTANCIA_ABRIR) {
      abrirTampa(false);
    }

    if (tampaAberta && distancia >= DISTANCIA_FECHAR) {
      fecharTampa(false);
    }
  }

  if (millis() - ultimoEnvio >= INTERVALO_TELEMETRIA) {
    ultimoEnvio = millis();
    publicarTelemetria(distancia);
  }

  delay(50);
}
