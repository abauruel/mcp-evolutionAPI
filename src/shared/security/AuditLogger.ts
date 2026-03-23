import { appendFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { AuditLog, SecurityContext } from './types.js';

/**
 * Serviço de Audit Logging para rastreabilidade de operações
 */
export class AuditLogger {
  private logDir: string;
  private logSuccessfulOperations: boolean;
  private logFailedOperations: boolean;

  constructor(
    logDir: string = './logs/audit',
    logSuccessfulOperations: boolean = true,
    logFailedOperations: boolean = true
  ) {
    this.logDir = logDir;
    this.logSuccessfulOperations = logSuccessfulOperations;
    this.logFailedOperations = logFailedOperations;
    this.ensureLogDir();
  }

  /**
   * Garante que o diretório de logs existe
   */
  private async ensureLogDir(): Promise<void> {
    if (!existsSync(this.logDir)) {
      await mkdir(this.logDir, { recursive: true });
    }
  }

  /**
   * Registra uma operação no log de auditoria
   */
  async log(
    context: SecurityContext,
    tool: string,
    args: Record<string, any>,
    success: boolean,
    executionTime: number,
    error?: string
  ): Promise<void> {
    // Verificar se devemos logar esta operação
    if (success && !this.logSuccessfulOperations) return;
    if (!success && !this.logFailedOperations) return;

    const auditLog: AuditLog = {
      timestamp: new Date(),
      apiKey: context.apiKey,
      role: context.role,
      tool,
      arguments: this.sanitizeArguments(args),
      ipAddress: context.ipAddress,
      success,
      error,
      executionTime,
    };

    // Escrever no arquivo de log
    const logLine = JSON.stringify(auditLog) + '\n';
    const logFile = this.getLogFileName();

    try {
      await appendFile(logFile, logLine, 'utf-8');
    } catch (err) {
      console.error('[AuditLogger] Erro ao escrever log:', err);
    }

    // Log também no console para debug
    const status = success ? '✅' : '❌';
    console.log(
      `[AUDIT ${status}] ${context.apiKey} | ${context.role} | ${tool} | ${executionTime}ms${error ? ` | Error: ${error}` : ''}`
    );
  }

  /**
   * Sanitiza argumentos sensíveis antes de logar
   */
  private sanitizeArguments(args: Record<string, any>): Record<string, any> {
    const sanitized = { ...args };
    const sensitiveKeys = ['token', 'apiKey', 'password', 'secret', 'credential'];

    for (const key in sanitized) {
      if (sensitiveKeys.some(sensitive => key.toLowerCase().includes(sensitive))) {
        sanitized[key] = '***REDACTED***';
      }
    }

    return sanitized;
  }

  /**
   * Retorna o nome do arquivo de log (rotação diária)
   */
  private getLogFileName(): string {
    const date = new Date().toISOString().split('T')[0];
    return path.join(this.logDir, `audit-${date}.jsonl`);
  }

  /**
   * Lê eventos de auditoria de um período
   * TODO: Implementar leitura de múltiplos arquivos de log
   */
  async readLogs(_startDate: Date, _endDate: Date): Promise<AuditLog[]> {
    // Implementação básica - em produção, usar uma solução robusta
    // como Elasticsearch, CloudWatch, etc.
    const logs: AuditLog[] = [];
    return logs;
  }

  /**
   * Gera um relatório de uso
   */
  async generateUsageReport(
    startDate: Date,
    endDate: Date
  ): Promise<{
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    requestsByTool: Record<string, number>;
    requestsByRole: Record<string, number>;
    averageExecutionTime: number;
  }> {
    const logs = await this.readLogs(startDate, endDate);

    const report = {
      totalRequests: logs.length,
      successfulRequests: logs.filter(l => l.success).length,
      failedRequests: logs.filter(l => !l.success).length,
      requestsByTool: {} as Record<string, number>,
      requestsByRole: {} as Record<string, number>,
      averageExecutionTime: 0,
    };

    let totalTime = 0;

    for (const log of logs) {
      // Contagem por ferramenta
      report.requestsByTool[log.tool] = (report.requestsByTool[log.tool] || 0) + 1;

      // Contagem por role
      report.requestsByRole[log.role] = (report.requestsByRole[log.role] || 0) + 1;

      totalTime += log.executionTime;
    }

    report.averageExecutionTime = logs.length > 0 ? totalTime / logs.length : 0;

    return report;
  }
}
