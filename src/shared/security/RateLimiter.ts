/**
 * Rate Limiter para proteção contra abuso e DDoS
 */
export class RateLimiter {
  private requests: Map<string, number[]>;
  private maxRequests: number;
  private windowMs: number;

  constructor(maxRequests: number, windowMs: number) {
    this.requests = new Map();
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  /**
   * Verifica se a requisição está dentro do limite
   */
  checkLimit(identifier: string): boolean {
    const now = Date.now();
    const timestamps = this.requests.get(identifier) || [];

    // Remover timestamps fora da janela de tempo
    const validTimestamps = timestamps.filter(
      timestamp => now - timestamp < this.windowMs
    );

    // Verificar se excedeu o limite
    if (validTimestamps.length >= this.maxRequests) {
      this.requests.set(identifier, validTimestamps);
      return false;
    }

    // Adicionar novo timestamp
    validTimestamps.push(now);
    this.requests.set(identifier, validTimestamps);
    return true;
  }

  /**
   * Retorna o número de requisições restantes para um identificador
   */
  getRemainingRequests(identifier: string): number {
    const now = Date.now();
    const timestamps = this.requests.get(identifier) || [];
    
    const validTimestamps = timestamps.filter(
      timestamp => now - timestamp < this.windowMs
    );

    return Math.max(0, this.maxRequests - validTimestamps.length);
  }

  /**
   * Retorna o tempo em ms até o reset da janela
   */
  getTimeUntilReset(identifier: string): number {
    const timestamps = this.requests.get(identifier) || [];
    
    if (timestamps.length === 0) {
      return 0;
    }

    const oldestTimestamp = Math.min(...timestamps);
    const now = Date.now();
    return Math.max(0, this.windowMs - (now - oldestTimestamp));
  }

  /**
   * Limpa os dados de um identificador
   */
  clear(identifier: string): void {
    this.requests.delete(identifier);
  }

  /**
   * Limpa todos os dados expirados (manutenção)
   */
  cleanup(): void {
    const now = Date.now();
    
    for (const [identifier, timestamps] of this.requests.entries()) {
      const validTimestamps = timestamps.filter(
        timestamp => now - timestamp < this.windowMs
      );

      if (validTimestamps.length === 0) {
        this.requests.delete(identifier);
      } else {
        this.requests.set(identifier, validTimestamps);
      }
    }
  }

  /**
   * Retorna estatísticas do rate limiter
   */
  getStats(): {
    totalIdentifiers: number;
    maxRequests: number;
    windowMs: number;
  } {
    return {
      totalIdentifiers: this.requests.size,
      maxRequests: this.maxRequests,
      windowMs: this.windowMs,
    };
  }
}
