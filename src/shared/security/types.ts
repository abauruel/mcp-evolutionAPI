/**
 * Tipos e enums para o sistema de segurança
 */

export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
  READONLY = 'readonly',
}

export interface ApiKeyConfig {
  key: string;
  role: UserRole;
  description: string;
  allowedTools?: string[];
  allowedIps?: string[];
  rateLimit?: {
    maxRequests: number;
    windowMs: number;
  };
}

export interface AuditLog {
  timestamp: Date;
  apiKey: string;
  role: UserRole;
  tool: string;
  arguments: Record<string, any>;
  ipAddress?: string;
  success: boolean;
  error?: string;
  executionTime: number;
}

export interface SecurityConfig {
  enabled: boolean;
  apiKeys: ApiKeyConfig[];
  globalRateLimit: {
    maxRequests: number;
    windowMs: number;
  };
  auditLogging: {
    enabled: boolean;
    logSuccessfulOperations: boolean;
    logFailedOperations: boolean;
  };
  ipWhitelist?: string[];
}

export interface SecurityContext {
  apiKey: string;
  role: UserRole;
  allowedTools: string[];
  ipAddress?: string;
}
