import dotenv from 'dotenv';
import { z } from 'zod';

// Carregar variáveis de ambiente
dotenv.config();

// Schema de validação para variáveis de ambiente
const envSchema = z.object({
  EVOLUTION_API_URL: z.string().url('URL da Evolution API inválida'),
  EVOLUTION_API_KEY: z.string().min(1, 'API Key é obrigatória'),
  DEFAULT_INSTANCE_NAME: z.string().optional(),
  HTTP_TIMEOUT: z.string().optional().transform(val => val ? parseInt(val) : 30000),
  
  // Configurações de Segurança
  SECURITY_ENABLED: z.string().optional().transform(val => val === 'true'),
  MCP_API_KEYS: z.string().optional(),
  RATE_LIMIT_MAX_REQUESTS: z.string().optional().transform(val => val ? parseInt(val) : 100),
  RATE_LIMIT_WINDOW_MS: z.string().optional().transform(val => val ? parseInt(val) : 60000),
  AUDIT_LOG_ENABLED: z.string().optional().transform(val => val !== 'false'),
  AUDIT_LOG_SUCCESSFUL: z.string().optional().transform(val => val !== 'false'),
  AUDIT_LOG_FAILED: z.string().optional().transform(val => val !== 'false'),
  IP_WHITELIST: z.string().optional(),
});

// Validar e exportar configurações
const env = envSchema.parse(process.env);

export const config = {
  evolutionApi: {
    baseUrl: env.EVOLUTION_API_URL,
    apiKey: env.EVOLUTION_API_KEY,
    timeout: env.HTTP_TIMEOUT,
  },
  defaultInstanceName: env.DEFAULT_INSTANCE_NAME,
  security: {
    enabled: env.SECURITY_ENABLED,
    apiKeysJson: env.MCP_API_KEYS,
    rateLimit: {
      maxRequests: env.RATE_LIMIT_MAX_REQUESTS,
      windowMs: env.RATE_LIMIT_WINDOW_MS,
    },
    auditLog: {
      enabled: env.AUDIT_LOG_ENABLED,
      logSuccessful: env.AUDIT_LOG_SUCCESSFUL,
      logFailed: env.AUDIT_LOG_FAILED,
    },
    ipWhitelist: env.IP_WHITELIST?.split(',').map(ip => ip.trim()).filter(Boolean),
  },
} as const;

export type Config = typeof config;
