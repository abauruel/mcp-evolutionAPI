/**
 * Exceções customizadas do domínio
 */

export class DomainException extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainException';
  }
}

export class InvalidInstanceNameException extends DomainException {
  constructor(instanceName: string) {
    super(`Nome de instância inválido: ${instanceName}`);
    this.name = 'InvalidInstanceNameException';
  }
}

export class InvalidPhoneNumberException extends DomainException {
  constructor(phoneNumber: string) {
    super(`Número de telefone inválido: ${phoneNumber}`);
    this.name = 'InvalidPhoneNumberException';
  }
}

export class InstanceNotFoundException extends DomainException {
  constructor(instanceName: string) {
    super(`Instância não encontrada: ${instanceName}`);
    this.name = 'InstanceNotFoundException';
  }
}

export class ConnectionException extends DomainException {
  constructor(message: string) {
    super(`Erro de conexão: ${message}`);
    this.name = 'ConnectionException';
  }
}
