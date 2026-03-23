import { IEvolutionApiRepository } from '../../domain/repositories/IEvolutionApiRepository.js';
import { ApiResponse, Message } from '../../domain/entities/Instance.js';
import { InvalidInstanceNameException, InvalidPhoneNumberException } from '../../domain/exceptions/DomainExceptions.js';

export interface SendMessageInput {
  instanceName: string;
  number: string;
  text: string;
}

/**
 * Use Case: Enviar mensagem de texto
 */
export class SendTextMessageUseCase {
  constructor(private readonly repository: IEvolutionApiRepository) {}

  async execute(input: SendMessageInput): Promise<ApiResponse<Message>> {
    // Validações
    if (!input.instanceName || input.instanceName.trim().length === 0) {
      throw new InvalidInstanceNameException(input.instanceName);
    }

    if (!input.number || input.number.trim().length === 0) {
      throw new InvalidPhoneNumberException(input.number);
    }

    if (!input.text || input.text.trim().length === 0) {
      throw new Error('O texto da mensagem não pode estar vazio');
    }

    // Execução
    return await this.repository.sendTextMessage(
      input.instanceName,
      input.number,
      input.text
    );
  }
}
