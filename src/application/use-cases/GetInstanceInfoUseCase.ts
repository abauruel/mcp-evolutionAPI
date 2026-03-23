import { IEvolutionApiRepository } from '../../domain/repositories/IEvolutionApiRepository.js';
import { ApiResponse, Instance } from '../../domain/entities/Instance.js';
import { InvalidInstanceNameException } from '../../domain/exceptions/DomainExceptions.js';

/**
 * Use Case: Obter informações de uma instância específica
 */
export class GetInstanceInfoUseCase {
  constructor(private readonly repository: IEvolutionApiRepository) {}

  async execute(instanceName: string): Promise<ApiResponse<Instance>> {
    if (!instanceName || instanceName.trim().length === 0) {
      throw new InvalidInstanceNameException(instanceName);
    }

    return await this.repository.getInstanceInfo(instanceName);
  }
}
