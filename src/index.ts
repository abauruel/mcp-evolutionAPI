#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  McpError,
  ErrorCode,
} from '@modelcontextprotocol/sdk/types.js';

import { config } from './shared/config/env.js';
import { loadApiKeysConfig } from './shared/config/security.js';
import { HttpClient } from './infrastructure/http/HttpClient.js';
import { EvolutionApiRepository } from './infrastructure/repositories/EvolutionApiRepository.js';
import { SecurityMiddleware, SecurityContext } from './shared/security/index.js';

// Use Cases
import { CreateInstanceUseCase } from './application/use-cases/CreateInstanceUseCase.js';
import { ListInstancesUseCase } from './application/use-cases/ListInstancesUseCase.js';
import { GetInstanceInfoUseCase } from './application/use-cases/GetInstanceInfoUseCase.js';
import { SendTextMessageUseCase } from './application/use-cases/SendTextMessageUseCase.js';
import { SendMediaMessageUseCase } from './application/use-cases/SendMediaMessageUseCase.js';
import { GetConnectionStateUseCase } from './application/use-cases/GetConnectionStateUseCase.js';
import { GetQRCodeUseCase } from './application/use-cases/GetQRCodeUseCase.js';

/**
 * Servidor MCP para Evolution API v2 com Segurança Integrada
 */
class EvolutionApiMcpServer {
  private server: Server;
  private httpClient: HttpClient;
  private repository: EvolutionApiRepository;
  private securityMiddleware: SecurityMiddleware;

  // Use Cases
  private createInstanceUseCase: CreateInstanceUseCase;
  private listInstancesUseCase: ListInstancesUseCase;
  private getInstanceInfoUseCase: GetInstanceInfoUseCase;
  private sendTextMessageUseCase: SendTextMessageUseCase;
  private sendMediaMessageUseCase: SendMediaMessageUseCase;
  private getConnectionStateUseCase: GetConnectionStateUseCase;
  private getQRCodeUseCase: GetQRCodeUseCase;

  constructor() {
    this.server = new Server(
      {
        name: 'evolution-api-mcp',
        version: '2.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    // Inicializar infraestrutura
    this.httpClient = new HttpClient({
      baseURL: config.evolutionApi.baseUrl,
      apiKey: config.evolutionApi.apiKey,
      timeout: config.evolutionApi.timeout,
    });

    this.repository = new EvolutionApiRepository(this.httpClient);

    // Inicializar Middleware de Segurança
    this.securityMiddleware = new SecurityMiddleware(
      loadApiKeysConfig(),
      config.security.rateLimit,
      config.security.auditLog,
      config.security.enabled
    );

    // Log status de segurança
    if (config.security.enabled) {
      console.log('🔒 [Security] Sistema de segurança HABILITADO');
      console.log(`   - Rate Limit: ${config.security.rateLimit.maxRequests} req/${config.security.rateLimit.windowMs}ms`);
      console.log(`   - Audit Log: ${config.security.auditLog.enabled ? 'ATIVO' : 'INATIVO'}`);
      console.log(`   - API Keys configuradas: ${this.securityMiddleware.getSecurityStats().apiKeys.length}`);
    } else {
      console.warn('⚠️  [Security] Sistema de segurança DESABILITADO - apenas para desenvolvimento local!');
    }

    // Inicializar Use Cases
    this.createInstanceUseCase = new CreateInstanceUseCase(this.repository);
    this.listInstancesUseCase = new ListInstancesUseCase(this.repository);
    this.getInstanceInfoUseCase = new GetInstanceInfoUseCase(this.repository);
    this.sendTextMessageUseCase = new SendTextMessageUseCase(this.repository);
    this.sendMediaMessageUseCase = new SendMediaMessageUseCase(this.repository);
    this.getConnectionStateUseCase = new GetConnectionStateUseCase(this.repository);
    this.getQRCodeUseCase = new GetQRCodeUseCase(this.repository);

    this.setupHandlers();
  }

  /**
   * Extrai API Key dos metadados da requisição ou variável de ambiente
   */
  private getApiKeyFromRequest(request: any): string | undefined {
    // Tentar pegar do metadata (para clientes MCP que suportam)
    const apiKey = request.meta?.apiKey || process.env.MCP_API_KEY;
    return apiKey;
  }

  private setupHandlers() {
    // Definição de todas as ferramentas disponíveis
    const allTools = [
      {
        name: 'create_instance',
        description: 'Criar uma nova instância do WhatsApp na Evolution API [Requer: ADMIN]',
        inputSchema: {
          type: 'object',
          properties: {
            instanceName: {
              type: 'string',
              description: 'Nome único para identificar a instância (3-50 caracteres, alfanumérico)',
            },
            token: {
              type: 'string',
              description: 'Token opcional para autenticação da instância',
            },
            webhookUrl: {
              type: 'string',
              description: 'URL do webhook para receber eventos',
            },
          },
          required: ['instanceName'],
        },
      },
      {
        name: 'list_instances',
        description: 'Listar todas as instâncias do WhatsApp criadas [Requer: USER/ADMIN/READONLY]',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'get_instance_info',
        description: 'Obter informações detalhadas de uma instância específica [Requer: USER/ADMIN/READONLY]',
        inputSchema: {
          type: 'object',
          properties: {
            instanceName: {
              type: 'string',
              description: 'Nome da instância',
            },
          },
          required: ['instanceName'],
        },
      },
      {
        name: 'get_connection_state',
        description: 'Obter o estado de conexão de uma instância [Requer: USER/ADMIN/READONLY]',
        inputSchema: {
          type: 'object',
          properties: {
            instanceName: {
              type: 'string',
              description: 'Nome da instância',
            },
          },
          required: ['instanceName'],
        },
      },
      {
        name: 'get_qr_code',
        description: 'Obter o QR Code para conectar uma instância ao WhatsApp [Requer: USER/ADMIN]',
        inputSchema: {
          type: 'object',
          properties: {
            instanceName: {
              type: 'string',
              description: 'Nome da instância',
            },
          },
          required: ['instanceName'],
        },
      },
      {
        name: 'send_text_message',
        description: 'Enviar uma mensagem de texto via WhatsApp [Requer: USER/ADMIN]',
        inputSchema: {
          type: 'object',
          properties: {
            instanceName: {
              type: 'string',
              description: 'Nome da instância',
            },
            number: {
              type: 'string',
              description: 'Número do destinatário (com código do país, ex: 5511999999999)',
            },
            text: {
              type: 'string',
              description: 'Texto da mensagem (máximo 4096 caracteres)',
            },
          },
          required: ['instanceName', 'number', 'text'],
        },
      },
      {
        name: 'send_media_message',
        description: 'Enviar uma mensagem de mídia (imagem, vídeo, áudio ou documento) via WhatsApp [Requer: USER/ADMIN]',
        inputSchema: {
          type: 'object',
          properties: {
            instanceName: {
              type: 'string',
              description: 'Nome da instância',
            },
            number: {
              type: 'string',
              description: 'Número do destinatário (com código do país)',
            },
            mediaUrl: {
              type: 'string',
              description: 'URL pública da mídia (HTTP/HTTPS)',
            },
            mediaType: {
              type: 'string',
              enum: ['image', 'video', 'audio', 'document'],
              description: 'Tipo da mídia',
            },
            caption: {
              type: 'string',
              description: 'Legenda opcional para a mídia',
            },
            fileName: {
              type: 'string',
              description: 'Nome do arquivo (obrigatório para documentos)',
            },
          },
          required: ['instanceName', 'number', 'mediaUrl', 'mediaType'],
        },
      },
    ];

    // Listar ferramentas disponíveis (filtradas por permissões se segurança ativa)
    this.server.setRequestHandler(ListToolsRequestSchema, async (request) => {
      // Se segurança está desabilitada, retornar todas as ferramentas
      if (!this.securityMiddleware.isEnabled()) {
        return { tools: allTools };
      }

      try {
        // Tentar autenticar para filtrar ferramentas
        const apiKey = this.getApiKeyFromRequest(request);
        if (!apiKey) {
          // Sem API key, retornar lista vazia ou erro
          return { tools: [] };
        }

        const context = await this.securityMiddleware.validateRequest(
          apiKey,
          'list_tools',
          {},
          undefined
        );

        // Filtrar ferramentas baseado nas permissões
        const allowedToolNames = this.securityMiddleware.getAllowedTools(context);
        const filteredTools = allTools.filter(tool =>
          allowedToolNames.includes(tool.name)
        );

        return { tools: filteredTools };
      } catch {
        // Em caso de erro, retornar todas (para compatibilidade)
        return { tools: allTools };
      }
    });

    // Executar ferramentas com validação de segurança
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const toolName = request.params.name;
      const args = (request.params.arguments as any) || {};
      const startTime = Date.now();
      let context: SecurityContext | undefined;

      try {
        // 1. Validação de segurança (autenticação, autorização, rate limit, input sanitization)
        const apiKey = this.getApiKeyFromRequest(request);
        context = await this.securityMiddleware.validateRequest(
          apiKey,
          toolName,
          args,
          undefined
        );

        // 2. Executar a ferramenta apropriada
        let result: any;

        switch (toolName) {
          case 'create_instance': {
            const { instanceName, token, webhookUrl } = args;
            result = await this.createInstanceUseCase.execute({
              instanceName,
              token,
              webhookUrl,
            });
            break;
          }

          case 'list_instances': {
            result = await this.listInstancesUseCase.execute();
            break;
          }

          case 'get_instance_info': {
            const { instanceName } = args;
            result = await this.getInstanceInfoUseCase.execute(instanceName);
            break;
          }

          case 'get_connection_state': {
            const { instanceName } = args;
            result = await this.getConnectionStateUseCase.execute(instanceName);
            break;
          }

          case 'get_qr_code': {
            const { instanceName } = args;
            result = await this.getQRCodeUseCase.execute(instanceName);
            break;
          }

          case 'send_text_message': {
            const { instanceName, number, text } = args;
            result = await this.sendTextMessageUseCase.execute({
              instanceName,
              number,
              text,
            });
            break;
          }

          case 'send_media_message': {
            const { instanceName, number, mediaUrl, mediaType, caption, fileName } = args;
            result = await this.sendMediaMessageUseCase.execute({
              instanceName,
              number,
              mediaUrl,
              mediaType,
              caption,
              fileName,
            });
            break;
          }

          default:
            throw new McpError(
              ErrorCode.MethodNotFound,
              `Ferramenta desconhecida: ${toolName}`
            );
        }

        // 3. Log de auditoria para operação bem-sucedida
        const executionTime = Date.now() - startTime;
        if (context) {
          await this.securityMiddleware.logOperation(
            context,
            toolName,
            args,
            true,
            executionTime
          );
        }

        // 4. Retornar resultado
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error) {
        // Log de auditoria para operação falhada
        const executionTime = Date.now() - startTime;
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';

        if (context) {
          await this.securityMiddleware.logOperation(
            context,
            toolName,
            args,
            false,
            executionTime,
            errorMessage
          );
        }

        // Re-lançar o erro para o MCP SDK tratar
        throw error;
      }
    });
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('🚀 Evolution API MCP Server v2.0.0 rodando...');
    
    if (this.securityMiddleware.isEnabled()) {
      console.error('🔒 Segurança habilitada - API Key obrigatória');
    } else {
      console.error('⚠️  Segurança desabilitada - apenas para desenvolvimento!');
    }
  }
}

// Iniciar servidor
const server = new EvolutionApiMcpServer();
server.run().catch((error) => {
  console.error('❌ Erro ao iniciar servidor:', error);
  process.exit(1);
});
