import { IEvolutionApiRepository } from '../../domain/repositories/IEvolutionApiRepository.js';
import { ApiResponse } from '../../domain/entities/Instance.js';
import { InvalidInstanceNameException } from '../../domain/exceptions/DomainExceptions.js';

/**
 * Use Case: Obter QR Code para conexão
 */
export class GetQRCodeUseCase {
  constructor(private readonly repository: IEvolutionApiRepository) {}

  async execute(instanceName: string): Promise<ApiResponse<{ qrcode: string; base64?: string }>> {
    if (!instanceName || instanceName.trim().length === 0) {
      throw new InvalidInstanceNameException(instanceName);
    }

    return await this.repository.getQRCode(instanceName);
  }
}
