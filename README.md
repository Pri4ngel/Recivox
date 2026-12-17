# Recivox MQTT

Projeto com ESP32, HC-SR04, micro servo SG90, LCD 16x2 e MQTT.

## Controle da tampa

- **Automático:** o HC-SR04 abre a tampa até 30 cm e fecha a partir de 35 cm.
- **Abrir tampa no dashboard:** coloca o ESP32 em modo manual e mantém a tampa aberta até um comando de fechamento.
- **Fechar tampa no dashboard:** força o servo para a posição fechada e devolve o controle ao sensor.

## MQTT

Broker padrão: `broker.hivemq.com:1883`

Tópicos:

- `recivox/ESP32-001/telemetry`
- `recivox/ESP32-001/event`
- `recivox/ESP32-001/command`

Comando para abrir:

```json
{"command":"open"}
```

Comando para fechar:

```json
{"command":"close"}
```

## Executar o projeto com o dashboard React

Requisitos: Node.js 20 ou superior (recomendado Node 22 LTS).

### 1. Instalar e iniciar o backend

Na raiz do projeto:

```bash
npm install
npm run dev
```

### 2. Executar o frontend em desenvolvimento

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

Acesse o endereço do Vite, normalmente `http://localhost:5173`. As chamadas `/api` são encaminhadas ao Express em `http://localhost:3000`.

### 3. Gerar o frontend para uso pelo Express

Dentro de `frontend`:

```bash
npm run build
```

O Vite publica os arquivos compilados em `public`, pasta que o Express já serve. Depois, acesse `http://localhost:3000`.

A interface React consome as rotas existentes de dashboard, stream SSE e comandos dos dispositivos. Backend, MQTT, SQLite, firmware e regras do protótipo não foram alterados.


## Pontuacao

O prototipo registra 1 ponto quando um ciclo automatico de descarte e concluido: o HC-SR04 detecta aproximacao, a tampa abre e, depois que o objeto se afasta, a tampa fecha. O ponto aparece no LCD, e o total e enviado por MQTT para o backend e exibido no dashboard. Comandos manuais de abrir/fechar nao geram ponto.


## Pontuacao pelo botao

- GPIO 23 usa `INPUT_PULLUP`. Ligue o botao entre GPIO 23 e GND.
- Cada nova abertura da tampa libera exatamente 1 pontuacao.
- O ponto so e registrado quando o botao e pressionado enquanto a tampa esta aberta.
- Pressionar o botao novamente no mesmo ciclo nao soma outro ponto.
- Fechar a tampa nao registra ponto.
- Depois que a tampa fecha, uma nova abertura libera novamente 1 ponto.
- O comando Abrir Tampa do dashboard tambem libera uma pontuacao para aquele ciclo.
- O comando Fechar Tampa apenas fecha a tampa e nao pontua.
