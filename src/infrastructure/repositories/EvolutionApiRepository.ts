import { IEvolutionApiRepository } from '../../domain/repositories/IEvolutionApiRepository.js';
import { Instance, Message, Contact, ConnectionState, Webhook, ApiResponse } from '../../domain/entities/Instance.js';
import { HttpClient } from '../http/HttpClient.js';
import { InstanceNotFoundException, ConnectionException } from '../../domain/exceptions/DomainExceptions.js';

/**
 * Implementação do repositório para comunicação com Evolution API v2
 */
export class EvolutionApiRepository implements IEvolutionApiRepository {
  constructor(private readonly httpClient: HttpClient) {}

  private handleError(error: any, defaultMessage: string): never {
    if (error.response) {
      const message = error.response.data?.message || error.response.data?.error || defaultMessage;
      throw new ConnectionException(message);
    } else if (error.request) {
      throw new ConnectionException('Sem resposta do servidor');
    } else {
      throw new ConnectionException(error.message || defaultMessage);
    }
  }

  private createSuccessResponse<T>(data: T): ApiResponse<T> {
    return {
      success: true,
      data,
    };
  }

  // Gerenciamento de Instâncias
  async createInstance(instanceName: string, token?: string, webhook?: string): Promise<ApiResponse<Instance>> {
    try {
      const payload: any = {
        instanceName,
        qrcode: true,
      };

      if (token) {
        payload.token = token;
      }

      if (webhook) {
        payload.webhook = webhook;
      }

      const response = await this.httpClient.post<any>('/instance/create', payload);
      return this.createSuccessResponse(response.data);
    } catch (error: any) {
      this.handleError(error, 'Erro ao criar instância');
    }
  }

  async fetchInstances(): Promise<ApiResponse<Instance[]>> {
    try {
      const response = await this.httpClient.get<Instance[]>('/instance/fetchInstances');
      return this.createSuccessResponse(response.data);
    } catch (error: any) {
      this.handleError(error, 'Erro ao buscar instâncias');
    }
  }

  async getInstanceInfo(instanceName: string): Promise<ApiResponse<Instance>> {
    try {
      const response = await this.httpClient.get<Instance>(`/instance/connectionState/${instanceName}`);
      return this.createSuccessResponse(response.data);
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new InstanceNotFoundException(instanceName);
      }
      this.handleError(error, 'Erro ao obter informações da instância');
    }
  }

  async deleteInstance(instanceName: string): Promise<ApiResponse<void>> {
    try {
      await this.httpClient.delete(`/instance/delete/${instanceName}`);
      return this.createSuccessResponse(undefined);
    } catch (error: any) {
      this.handleError(error, 'Erro ao deletar instância');
    }
  }

  async restartInstance(instanceName: string): Promise<ApiResponse<void>> {
    try {
      await this.httpClient.put(`/instance/restart/${instanceName}`);
      return this.createSuccessResponse(undefined);
    } catch (error: any) {
      this.handleError(error, 'Erro ao reiniciar instância');
    }
  }

  async connectInstance(instanceName: string): Promise<ApiResponse<ConnectionState>> {
    try {
      const response = await this.httpClient.get<ConnectionState>(`/instance/connect/${instanceName}`);
      return this.createSuccessResponse(response.data);
    } catch (error: any) {
      this.handleError(error, 'Erro ao conectar instância');
    }
  }

  async logoutInstance(instanceName: string): Promise<ApiResponse<void>> {
    try {
      await this.httpClient.delete(`/instance/logout/${instanceName}`);
      return this.createSuccessResponse(undefined);
    } catch (error: any) {
      this.handleError(error, 'Erro ao fazer logout da instância');
    }
  }

  // Gerenciamento de Conexão
  async getConnectionState(instanceName: string): Promise<ApiResponse<ConnectionState>> {
    try {
      const response = await this.httpClient.get<ConnectionState>(`/instance/connectionState/${instanceName}`);
      return this.createSuccessResponse(response.data);
    } catch (error: any) {
      this.handleError(error, 'Erro ao obter estado de conexão');
    }
  }

  // Envio de Mensagens
  async sendTextMessage(instanceName: string, number: string, text: string): Promise<ApiResponse<Message>> {
    try {
      const payload = {
        number: number,
        text: text,
      };

      const response = await this.httpClient.post<Message>(`/message/sendText/${instanceName}`, payload);
      return this.createSuccessResponse(response.data);
    } catch (error: any) {
      this.handleError(error, 'Erro ao enviar mensagem de texto');
    }
  }

  async sendMediaMessage(
    instanceName: string,
    number: string,
    mediaUrl: string,
    mediaType: 'image' | 'video' | 'audio' | 'document',
    caption?: string,
    fileName?: string
  ): Promise<ApiResponse<Message>> {
    try {
      const payload: any = {
        number: number,
        mediatype: mediaType,
        media: mediaUrl,
      };

      if (caption) {
        payload.caption = caption;
      }

      if (fileName) {
        payload.fileName = fileName;
      }

      const endpoint = `/message/sendMedia/${instanceName}`;
      const response = await this.httpClient.post<Message>(endpoint, payload);
      return this.createSuccessResponse(response.data);
    } catch (error: any) {
      this.handleError(error, 'Erro ao enviar mensagem de mídia');
    }
  }

  // Gerenciamento de Contatos
  async getContacts(instanceName: string): Promise<ApiResponse<Contact[]>> {
    try {
      const response = await this.httpClient.get<Contact[]>(`/chat/findContacts/${instanceName}`);
      return this.createSuccessResponse(response.data);
    } catch (error: any) {
      this.handleError(error, 'Erro ao buscar contatos');
    }
  }

  async getContactInfo(instanceName: string, number: string): Promise<ApiResponse<Contact>> {
    try {
      const response = await this.httpClient.get<Contact>(`/chat/findContact/${instanceName}`, {
        params: { number },
      });
      return this.createSuccessResponse(response.data);
    } catch (error: any) {
      this.handleError(error, 'Erro ao buscar informações do contato');
    }
  }

  // Webhooks
  async setWebhook(instanceName: string, webhookUrl: string, events?: string[]): Promise<ApiResponse<Webhook>> {
    try {
      const payload: any = {
        url: webhookUrl,
        enabled: true,
      };

      if (events && events.length > 0) {
        payload.events = events;
      }

      const response = await this.httpClient.post<Webhook>(`/webhook/set/${instanceName}`, payload);
      return this.createSuccessResponse(response.data);
    } catch (error: any) {
      this.handleError(error, 'Erro ao configurar webhook');
    }
  }

  async getWebhook(instanceName: string): Promise<ApiResponse<Webhook>> {
    try {
      const response = await this.httpClient.get<Webhook>(`/webhook/find/${instanceName}`);
      return this.createSuccessResponse(response.data);
    } catch (error: any) {
      this.handleError(error, 'Erro ao obter webhook');
    }
  }

  // Perfil
  async updateProfileName(instanceName: string, name: string): Promise<ApiResponse<void>> {
    try {
      await this.httpClient.post(`/profile/updateProfileName/${instanceName}`, { name });
      return this.createSuccessResponse(undefined);
    } catch (error: any) {
      this.handleError(error, 'Erro ao atualizar nome do perfil');
    }
  }

  async updateProfileStatus(instanceName: string, status: string): Promise<ApiResponse<void>> {
    try {
      await this.httpClient.post(`/profile/updateProfileStatus/${instanceName}`, { status });
      return this.createSuccessResponse(undefined);
    } catch (error: any) {
      this.handleError(error, 'Erro ao atualizar status do perfil');
    }
  }

  async updateProfilePicture(instanceName: string, pictureUrl: string): Promise<ApiResponse<void>> {
    try {
      await this.httpClient.post(`/profile/updateProfilePicture/${instanceName}`, { picture: pictureUrl });
      return this.createSuccessResponse(undefined);
    } catch (error: any) {
      this.handleError(error, 'Erro ao atualizar foto do perfil');
    }
  }

  // QR Code
  async getQRCode(instanceName: string): Promise<ApiResponse<{ qrcode: string; base64?: string }>> {
    try {
      const response = await this.httpClient.get<{ qrcode: string; base64?: string }>(
        `/instance/connect/${instanceName}`
      );
      return this.createSuccessResponse(response.data);
    } catch (error: any) {
      this.handleError(error, 'Erro ao obter QR Code');
    }
  }
}
