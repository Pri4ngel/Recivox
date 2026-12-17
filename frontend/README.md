# Front-end React — Recivox MQTT

Esta pasta contém a nova interface em React. O backend Express, o serviço MQTT, o banco SQLite, as rotas HTTP e o firmware ESP32 permanecem como estavam no projeto original.

## Requisitos

- Node.js 18 ou superior (recomendado Node 20 LTS)
- O backend original instalado na raiz do projeto

## Desenvolvimento

1. Abra um terminal na raiz `Recivox_MQTT` e inicie o backend:

   ```bash
   npm install
   npm run dev
   ```

2. Em outro terminal, entre na pasta `frontend` e instale as dependências:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. Acesse o endereço informado pelo Vite (normalmente `http://localhost:5173`). As chamadas `/api` são encaminhadas ao backend em `http://localhost:3000`.

## Gerar a interface para o Express

Dentro da pasta `frontend`, execute:

```bash
npm run build
```

O Vite gera o front-end compilado na pasta `public` da raiz, que já é servida pelo Express original. Depois, mantenha o backend iniciado e acesse `http://localhost:3000`.

## O que a interface consome

- `GET /api/dashboard`
- `GET /api/dashboard/stream` (SSE)
- `POST /api/devices/:deviceId/command`

Nenhuma rota do backend foi modificada. A atualização em tempo real continua recebendo `snapshot`, `mqtt_status`, `telemetry` e `event` pelo mesmo stream SSE.
