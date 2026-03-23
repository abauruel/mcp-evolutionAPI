/**
 * Representa uma instância do WhatsApp na Evolution API
 */
export interface Instance {
  instanceName: string;
  status: InstanceStatus;
  serverUrl?: string;
  apikey?: string;
  owner?: string;
  profileName?: string;
  profilePictureUrl?: string;
  profileStatus?: string;
}

export enum InstanceStatus {
  CONNECTED = 'open',
  CONNECTING = 'connecting',
  DISCONNECTED = 'close',
}

/**
 * Representa informações sobre uma mensagem
 */
export interface Message {
  key: MessageKey;
  message?: MessageContent;
  messageTimestamp?: number;
  status?: MessageStatus;
}

export interface MessageKey {
  remoteJid: string;
  fromMe: boolean;
  id: string;
}

export interface MessageContent {
  conversation?: string;
  imageMessage?: MediaMessage;
  videoMessage?: MediaMessage;
  audioMessage?: MediaMessage;
  documentMessage?: DocumentMessage;
}

export interface MediaMessage {
  url?: string;
  mimetype?: string;
  caption?: string;
  fileSha256?: string;
  fileLength?: number;
}

export interface DocumentMessage extends MediaMessage {
  fileName?: string;
  pageCount?: number;
}

export enum MessageStatus {
  PENDING = 'PENDING',
  SENT = 'SENT',
  RECEIVED = 'RECEIVED',
  READ = 'READ',
  PLAYED = 'PLAYED',
  DELETED = 'DELETED',
  ERROR = 'ERROR',
}

/**
 * Representa um contato do WhatsApp
 */
export interface Contact {
  id: string;
  name?: string;
  pushName?: string;
  profilePictureUrl?: string;
}

/**
 * Representa informações de conexão da instância
 */
export interface ConnectionState {
  instance: string;
  state: 'open' | 'close' | 'connecting';
}

/**
 * Representa um webhook configurado
 */
export interface Webhook {
  url: string;
  enabled: boolean;
  events?: string[];
}

/**
 * Tipo genérico para respostas de sucesso da API
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
