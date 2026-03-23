import { McpError, ErrorCode } from '@modelcontextprotocol/sdk/types.js';
import { AuthenticationService } from './AuthenticationService.js';
import { AuthorizationService } from './AuthorizationService.js';
import { RateLimiter } from './RateLimiter.js';
import { AuditLogger } from './AuditLogger.js';
import { InputValidator } from './InputValidator.js';
import { SecurityContext, ApiKeyConfig } from './types.js';

/**
 * Middleware de Segurança - Orquestra todas as camadas de proteção
 */
export class SecurityMiddleware {
  private authService: AuthenticationService;
  private authzService: AuthorizationService;
  private rateLimiter: RateLimiter;
  private auditLogger: AuditLogger;
  private enabled: boolean;

  constructor(
    apiKeysConfig: ApiKeyConfig[],
    rateLimitConfig: { maxRequests: number; windowMs: number },
    auditConfig: {
      enabled: boolean;
      logSuccessful: boolean;
      logFailed: boolean;
    },
    enabled: boolean = true
  ) {
    this.authService = new AuthenticationService(apiKeysConfig);
    this.authzService = new AuthorizationService();
    this.rateLimiter = new RateLimiter(
      rateLimitConfig.maxRequests,
      rateLimitConfig.windowMs
    );
    this.auditLogger = new AuditLogger(
      './logs/audit',
      auditConfig.logSuccessful,
      auditConfig.logFailed
    );
    this.enabled = enabled;

    // Cleanup periódico do rate limiter (a cada 5 minutos)
    if (enabled) {
      setInterval(() => this.rateLimiter.cleanup(), 5 * 60 * 1000);
    }
  }

  /**
   * Valida uma requisição antes de executar
   */
  async validateRequest(
    apiKey: string | undefined,
    toolName: string,
    args: Record<string, any>,
    ipAddress?: string
  ): Promise<SecurityContext> {
    // Se segurança está desabilitada, retornar contexto default
    if (!this.enabled) {
      return {
        apiKey: 'default',
        role: 'admin' as any,
        allowedTools: [],
        ipAddress,
      };
    }

    const startTime = Date.now();

    try {
      // 1. Autenticação
      if (!apiKey) {
        throw new McpError(
          ErrorCode.InvalidRequest,
          'API Key não fornecida. Adicione o header X-API-Key ou configure MCP_API_KEY'
        );
      }

      const context = this.authService.authenticate(apiKey, ipAddress);
      if (!context) {
        await this.auditLogger.log(
          { apiKey: apiKey.substring(0, 8), role: 'unknown' as any, allowedTools: [] },
          toolName,
          args,
          false,
          Date.now() - startTime,
          'API Key inválida'
        );
        throw new McpError(ErrorCode.InvalidRequest, 'API Key inválida');
      }

      // 2. Rate Limiting
      const withinLimit = this.rateLimiter.checkLimit(apiKey);
      if (!withinLimit) {
        const timeUntilReset = this.rateLimiter.getTimeUntilReset(apiKey);
        await this.auditLogger.log(
          context,
          toolName,
          args,
          false,
          Date.now() - startTime,
          'Rate limit excedido'
        );
        throw new McpError(
          ErrorCode.InvalidRequest,
          `Rate limit excedido. Tente novamente em ${Math.ceil(timeUntilReset / 1000)}s`
        );
      }

      // 3. Autorização
      const authorized = this.authzService.authorize(context, toolName);
      if (!authorized) {
        await this.auditLogger.log(
          context,
          toolName,
          args,
          false,
          Date.now() - startTime,
          'Permissão negada'
        );
        throw new McpError(
          ErrorCode.InvalidRequest,
          `Sem permissão para executar '${toolName}'. Role '${context.role}' não tem acesso`
        );
      }

      // 4. Validação de Input
      InputValidator.validateToolArguments(toolName, args);

      return context;
    } catch (error) {
      if (error instanceof McpError) {
        throw error;
      }
      throw new McpError(
        ErrorCode.InvalidRequest,
        error instanceof Error ? error.message : 'Erro na validação de segurança'
      );
    }
  }

  /**
   * Registra o resultado de uma operação no audit log
   */
  async logOperation(
    context: SecurityContext,
    toolName: string,
    args: Record<string, any>,
    success: boolean,
    executionTime: number,
    error?: string
  ): Promise<void> {
    if (!this.enabled) return;

    await this.auditLogger.log(context, toolName, args, success, executionTime, error);
  }

  /**
   * Retorna estatísticas de segurança
   */
  getSecurityStats(): {
    rateLimiter: any;
    apiKeys: Array<{ key: string; role: string; description: string }>;
  } {
    return {
      rateLimiter: this.rateLimiter.getStats(),
      apiKeys: this.authService.listApiKeys(),
    };
  }

  /**
   * Retorna as ferramentas permitidas para um contexto
   */
  getAllowedTools(context: SecurityContext): string[] {
    return this.authzService.getAllowedTools(context);
  }

  /**
   * Verifica se a segurança está habilitada
   */
  isEnabled(): boolean {
    return this.enabled;
  }
}
