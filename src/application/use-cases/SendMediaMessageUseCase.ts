import { IEvolutionApiRepository } from '../../domain/repositories/IEvolutionApiRepository.js';
import { ApiResponse, Message } from '../../domain/entities/Instance.js';
import { InvalidInstanceNameException, InvalidPhoneNumberException } from '../../domain/exceptions/DomainExceptions.js';

export interface SendMediaMessageInput {
  instanceName: string;
  number: string;
  mediaUrl: string;
  mediaType: 'image' | 'video' | 'audio' | 'document';
  caption?: string;
  fileName?: string;
}

/**
 * Use Case: Enviar mensagem de mídia (imagem, vídeo, áudio, documento)
 */
export class SendMediaMessageUseCase {
  constructor(private readonly repository: IEvolutionApiRepository) {}

  async execute(input: SendMediaMessageInput): Promise<ApiResponse<Message>> {
    // Validações
    if (!input.instanceName || input.instanceName.trim().length === 0) {
      throw new InvalidInstanceNameException(input.instanceName);
    }

    if (!input.number || input.number.trim().length === 0) {
      throw new InvalidPhoneNumberException(input.number);
    }

    if (!input.mediaUrl || input.mediaUrl.trim().length === 0) {
      throw new Error('A URL da mídia não pode estar vazia');
    }

    // Execução
    return await this.repository.sendMediaMessage(
      input.instanceName,
      input.number,
      input.mediaUrl,
      input.mediaType,
      input.caption,
      input.fileName
    );
  }
}
