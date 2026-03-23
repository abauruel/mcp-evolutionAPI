/**
 * Serviço de validação e sanitização de inputs
 */
export class InputValidator {
  /**
   * Valida e sanitiza o nome de uma instância
   */
  static validateInstanceName(instanceName: string): string {
    if (!instanceName || typeof instanceName !== 'string') {
      throw new Error('Nome da instância é obrigatório e deve ser uma string');
    }

    // Remover espaços extras
    const sanitized = instanceName.trim();

    // Validar comprimento
    if (sanitized.length < 3 || sanitized.length > 50) {
      throw new Error('Nome da instância deve ter entre 3 e 50 caracteres');
    }

    // Validar formato (apenas letras, números, underscore e hífen)
    if (!/^[a-zA-Z0-9_-]+$/.test(sanitized)) {
      throw new Error(
        'Nome da instância deve conter apenas letras, números, underscore e hífen'
      );
    }

    return sanitized;
  }

  /**
   * Valida e sanitiza um número de telefone
   */
  static validatePhoneNumber(number: string): string {
    if (!number || typeof number !== 'string') {
      throw new Error('Número de telefone é obrigatório');
    }

    // Remover caracteres não numéricos
    const sanitized = number.replace(/\D/g, '');

    // Validar formato (deve ter entre 10 e 15 dígitos)
    if (sanitized.length < 10 || sanitized.length > 15) {
      throw new Error('Número de telefone inválido (deve ter entre 10 e 15 dígitos)');
    }

    return sanitized;
  }

  /**
   * Valida e sanitiza texto de mensagem
   */
  static validateMessageText(text: string): string {
    if (!text || typeof text !== 'string') {
      throw new Error('Texto da mensagem é obrigatório');
    }

    const sanitized = text.trim();

    // Validar comprimento máximo
    if (sanitized.length === 0) {
      throw new Error('Texto da mensagem não pode estar vazio');
    }

    if (sanitized.length > 4096) {
      throw new Error('Texto da mensagem muito longo (máximo 4096 caracteres)');
    }

    // Remover caracteres de controle perigosos
    return sanitized.replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, '');
  }

  /**
   * Valida uma URL
   */
  static validateUrl(url: string): string {
    if (!url || typeof url !== 'string') {
      throw new Error('URL é obrigatória');
    }

    const sanitized = url.trim();

    try {
      const parsed = new URL(sanitized);
      
      // Validar protocolo (apenas http e https)
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new Error('URL deve usar protocolo HTTP ou HTTPS');
      }

      return sanitized;
    } catch {
      throw new Error('URL inválida');
    }
  }

  /**
   * Valida tipo de mídia
   */
  static validateMediaType(mediaType: string): string {
    const validTypes = ['image', 'video', 'audio', 'document'];

    if (!validTypes.includes(mediaType)) {
      throw new Error(`Tipo de mídia inválido. Tipos válidos: ${validTypes.join(', ')}`);
    }

    return mediaType;
  }

  /**
   * Sanitiza argumentos genéricos removendo propriedades sensíveis
   */
  static sanitizeArguments(args: Record<string, any>): Record<string, any> {
    const sanitized = { ...args };
    const sensitiveKeys = ['__proto__', 'constructor', 'prototype'];

    for (const key of sensitiveKeys) {
      delete sanitized[key];
    }

    return sanitized;
  }

  /**
   * Detecta tentativas de injeção de código
   */
  static detectInjection(input: string): boolean {
    const injectionPatterns = [
      /<script[^>]*>.*?<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
      /<iframe/gi,
      /eval\(/gi,
      /exec\(/gi,
    ];

    return injectionPatterns.some(pattern => pattern.test(input));
  }

  /**
   * Valida todos os argumentos de uma ferramenta
   */
  static validateToolArguments(
    toolName: string,
    args: Record<string, any>
  ): Record<string, any> {
    const sanitized = this.sanitizeArguments(args);

    switch (toolName) {
      case 'create_instance':
        if (sanitized.instanceName) {
          sanitized.instanceName = this.validateInstanceName(sanitized.instanceName);
        }
        if (sanitized.webhookUrl) {
          sanitized.webhookUrl = this.validateUrl(sanitized.webhookUrl);
        }
        break;

      case 'send_text_message':
        if (sanitized.number) {
          sanitized.number = this.validatePhoneNumber(sanitized.number);
        }
        if (sanitized.text) {
          sanitized.text = this.validateMessageText(sanitized.text);
          if (this.detectInjection(sanitized.text)) {
            throw new Error('Tentativa de injeção de código detectada');
          }
        }
        break;

      case 'send_media_message':
        if (sanitized.number) {
          sanitized.number = this.validatePhoneNumber(sanitized.number);
        }
        if (sanitized.mediaUrl) {
          sanitized.mediaUrl = this.validateUrl(sanitized.mediaUrl);
        }
        if (sanitized.mediaType) {
          sanitized.mediaType = this.validateMediaType(sanitized.mediaType);
        }
        break;

      case 'get_instance_info':
      case 'get_connection_state':
      case 'get_qr_code':
        if (sanitized.instanceName) {
          sanitized.instanceName = this.validateInstanceName(sanitized.instanceName);
        }
        break;
    }

    return sanitized;
  }
}
