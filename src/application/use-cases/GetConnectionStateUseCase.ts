import { IEvolutionApiRepository } from '../../domain/repositories/IEvolutionApiRepository.js';
import { ApiResponse, ConnectionState } from '../../domain/entities/Instance.js';
import { InvalidInstanceNameException } from '../../domain/exceptions/DomainExceptions.js';

/**
 * Use Case: Obter o estado de conexão de uma instância
 */
export class GetConnectionStateUseCase {
  constructor(private readonly repository: IEvolutionApiRepository) {}

  async execute(instanceName: string): Promise<ApiResponse<ConnectionState>> {
    if (!instanceName || instanceName.trim().length === 0) {
      throw new InvalidInstanceNameException(instanceName);
    }

    return await this.repository.getConnectionState(instanceName);
  }
}
