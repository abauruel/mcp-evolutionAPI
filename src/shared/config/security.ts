import { ApiKeyConfig, UserRole } from '../security/types.js';
import { config } from './env.js';

/**
 * Carrega as configurações de API Keys do ambiente
 */
export function loadApiKeysConfig(): ApiKeyConfig[] {
  // Se segurança está desabilitada, retornar array vazio
  if (!config.security.enabled) {
    return [];
  }

  // Se MCP_API_KEYS está configurado, fazer parse
  if (config.security.apiKeysJson) {
    try {
      const apiKeys = JSON.parse(config.security.apiKeysJson);
      return apiKeys;
    } catch (error) {
      console.error('[SecurityConfig] Erro ao fazer parse de MCP_API_KEYS:', error);
      throw new Error('MCP_API_KEYS inválido. Deve ser um JSON array válido');
    }
  }

  // Configuração default de desenvolvimento (WARNING: NÃO USE EM PRODUÇÃO)
  console.warn(
    '[SecurityConfig] ⚠️  ATENÇÃO: Usando API Keys de desenvolvimento. Configure MCP_API_KEYS em produção!'
  );

  return [
    {
      key: 'mcp_dev_admin_key_12345',
      role: UserRole.ADMIN,
      description: 'Admin key para desenvolvimento (NÃO USE EM PRODUÇÃO)',
      allowedTools: [],
      rateLimit: {
        maxRequests: 100,
        windowMs: 60000,
      },
    },
    {
      key: 'mcp_dev_user_key_67890',
      role: UserRole.USER,
      description: 'User key para desenvolvimento (NÃO USE EM PRODUÇÃO)',
      allowedTools: [],
      rateLimit: {
        maxRequests: 50,
        windowMs: 60000,
      },
    },
    {
      key: 'mcp_dev_readonly_key_abcdef',
      role: UserRole.READONLY,
      description: 'Readonly key para desenvolvimento (NÃO USE EM PRODUÇÃO)',
      allowedTools: [],
      rateLimit: {
        maxRequests: 30,
        windowMs: 60000,
      },
    },
  ];
}

/**
 * Exemplo de configuração de API Keys para produção
 */
export const API_KEYS_EXAMPLE: ApiKeyConfig[] = [
  {
    key: 'mcp_prod_admin_a1b2c3d4e5f6...',
    role: UserRole.ADMIN,
    description: 'Admin production key',
    allowedIps: ['10.0.0.1', '192.168.1.100'],
    rateLimit: {
      maxRequests: 200,
      windowMs: 60000, // 200 requisições por minuto
    },
  },
  {
    key: 'mcp_prod_user_x9y8z7w6v5u4...',
    role: UserRole.USER,
    description: 'User production key',
    allowedTools: [
      'list_instances',
      'get_instance_info',
      'send_text_message',
      'send_media_message',
    ],
    rateLimit: {
      maxRequests: 100,
      windowMs: 60000, // 100 requisições por minuto
    },
  },
  {
    key: 'mcp_prod_readonly_k5j4h3g2f1...',
    role: UserRole.READONLY,
    description: 'Readonly production key for monitoring',
    allowedTools: ['list_instances', 'get_instance_info', 'get_connection_state'],
    rateLimit: {
      maxRequests: 50,
      windowMs: 60000, // 50 requisições por minuto
    },
  },
];
