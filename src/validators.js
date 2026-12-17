const { z } = require('zod');

const telemetrySchema = z.object({
  device_id: z.string().min(1),
  distancia_cm: z.number().finite().min(0).max(999),
  tampa_aberta: z.boolean(),
  wifi_rssi: z.number().int().optional(),
  uptime_ms: z.number().nonnegative().optional(),
  pontos: z.number().int().nonnegative().optional()
});

const eventSchema = z.object({
  device_id: z.string().min(1),
  event: z.enum(['tampa_aberta','tampa_fechada','mqtt_conectado','ponto_registrado']),
  pontos: z.number().int().nonnegative().optional()
});

module.exports = { telemetrySchema, eventSchema };
