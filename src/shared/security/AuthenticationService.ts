import crypto from 'crypto';
import { ApiKeyConfig, UserRole, SecurityContext } from './types.js';

/**
 * Serviço de autenticação para validação de API Keys
 */
export class AuthenticationService {
  private apiKeys: Map<string, ApiKeyConfig>;

  constructor(apiKeysConfig: ApiKeyConfig[]) {
    this.apiKeys = new Map();
    apiKeysConfig.forEach(config => {
      this.apiKeys.set(config.key, config);
    });
  }

  /**
   * Valida uma API Key e retorna o contexto de segurança
   */
  authenticate(apiKey: string, ipAddress?: string): SecurityContext | null {
    const config = this.apiKeys.get(apiKey);
    
    if (!config) {
      return null;
    }

    // Validar IP se houver whitelist configurada
    if (config.allowedIps && config.allowedIps.length > 0) {
      if (!ipAddress || !config.allowedIps.includes(ipAddress)) {
        throw new Error(`IP ${ipAddress} não autorizado para esta API Key`);
      }
    }

    return {
      apiKey: this.maskApiKey(apiKey),
      role: config.role,
      allowedTools: config.allowedTools || [],
      ipAddress,
    };
  }

  /**
   * Gera uma nova API Key segura
   */
  static generateApiKey(): string {
    return `mcp_${crypto.randomBytes(32).toString('hex')}`;
  }

  /**
   * Mascara a API Key para logs (mostra apenas os primeiros e últimos 4 caracteres)
   */
  private maskApiKey(apiKey: string): string {
    if (apiKey.length <= 8) return '****';
    return `${apiKey.substring(0, 4)}...${apiKey.substring(apiKey.length - 4)}`;
  }

  /**
   * Lista todas as API Keys configuradas (mascaradas)
   */
  listApiKeys(): Array<{ key: string; role: UserRole; description: string }> {
    return Array.from(this.apiKeys.entries()).map(([key, config]) => ({
      key: this.maskApiKey(key),
      role: config.role,
      description: config.description,
    }));
  }

  /**
   * Valida se uma API Key existe
   */
  isValidApiKey(apiKey: string): boolean {
    return this.apiKeys.has(apiKey);
  }
}
