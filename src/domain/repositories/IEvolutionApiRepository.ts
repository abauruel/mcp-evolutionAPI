import { Instance, Message, Contact, ConnectionState, Webhook, ApiResponse } from '../entities/Instance.js';

/**
 * Interface para o repositório da Evolution API
 * Define os contratos que devem ser implementados pela camada de infraestrutura
 */
export interface IEvolutionApiRepository {
  // Gerenciamento de Instâncias
  createInstance(instanceName: string, token?: string, webhook?: string): Promise<ApiResponse<Instance>>;
  fetchInstances(): Promise<ApiResponse<Instance[]>>;
  getInstanceInfo(instanceName: string): Promise<ApiResponse<Instance>>;
  deleteInstance(instanceName: string): Promise<ApiResponse<void>>;
  restartInstance(instanceName: string): Promise<ApiResponse<void>>;
  connectInstance(instanceName: string): Promise<ApiResponse<ConnectionState>>;
  logoutInstance(instanceName: string): Promise<ApiResponse<void>>;
  
  // Gerenciamento de Conexão
  getConnectionState(instanceName: string): Promise<ApiResponse<ConnectionState>>;
  
  // Envio de Mensagens
  sendTextMessage(instanceName: string, number: string, text: string): Promise<ApiResponse<Message>>;
  sendMediaMessage(
    instanceName: string, 
    number: string, 
    mediaUrl: string, 
    mediaType: 'image' | 'video' | 'audio' | 'document',
    caption?: string,
    fileName?: string
  ): Promise<ApiResponse<Message>>;
  
  // Gerenciamento de Contatos
  getContacts(instanceName: string): Promise<ApiResponse<Contact[]>>;
  getContactInfo(instanceName: string, number: string): Promise<ApiResponse<Contact>>;
  
  // Webhooks
  setWebhook(instanceName: string, webhookUrl: string, events?: string[]): Promise<ApiResponse<Webhook>>;
  getWebhook(instanceName: string): Promise<ApiResponse<Webhook>>;
  
  // Perfil
  updateProfileName(instanceName: string, name: string): Promise<ApiResponse<void>>;
  updateProfileStatus(instanceName: string, status: string): Promise<ApiResponse<void>>;
  updateProfilePicture(instanceName: string, pictureUrl: string): Promise<ApiResponse<void>>;
  
  // QR Code
  getQRCode(instanceName: string): Promise<ApiResponse<{ qrcode: string; base64?: string }>>;
}
