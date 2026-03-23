import { IEvolutionApiRepository } from '../../domain/repositories/IEvolutionApiRepository.js';
import { ApiResponse, Instance } from '../../domain/entities/Instance.js';

/**
 * Use Case: Listar todas as instâncias
 */
export class ListInstancesUseCase {
  constructor(private readonly repository: IEvolutionApiRepository) {}

  async execute(): Promise<ApiResponse<Instance[]>> {
    return await this.repository.fetchInstances();
  }
}
