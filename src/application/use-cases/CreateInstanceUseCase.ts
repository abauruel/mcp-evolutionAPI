import { IEvolutionApiRepository } from '../../domain/repositories/IEvolutionApiRepository.js';
import { ApiResponse, Instance } from '../../domain/entities/Instance.js';
import { InvalidInstanceNameException } from '../../domain/exceptions/DomainExceptions.js';

export interface CreateInstanceInput {
  instanceName: string;
  token?: string;
  webhookUrl?: string;
}

/**
 * Use Case: Criar uma nova instância do WhatsApp
 */
export class CreateInstanceUseCase {
  constructor(private readonly repository: IEvolutionApiRepository) {}

  async execute(input: CreateInstanceInput): Promise<ApiResponse<Instance>> {
    // Validação
    if (!input.instanceName || input.instanceName.trim().length === 0) {
      throw new InvalidInstanceNameException(input.instanceName);
    }

    // Execução
    return await this.repository.createInstance(
      input.instanceName,
      input.token,
      input.webhookUrl
    );
  }
}
