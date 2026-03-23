import { UserRole, SecurityContext } from './types.js';

/**
 * Serviço de autorização para controle de permissões (RBAC)
 */
export class AuthorizationService {
  // Mapeamento de ferramentas por nível de permissão
  private static readonly TOOL_PERMISSIONS: Record<UserRole, string[]> = {
    [UserRole.ADMIN]: [
      'create_instance',
      'list_instances',
      'get_instance_info',
      'get_connection_state',
      'get_qr_code',
      'send_text_message',
      'send_media_message',
    ],
    [UserRole.USER]: [
      'list_instances',
      'get_instance_info',
      'get_connection_state',
      'get_qr_code',
      'send_text_message',
      'send_media_message',
    ],
    [UserRole.READONLY]: [
      'list_instances',
      'get_instance_info',
      'get_connection_state',
    ],
  };

  /**
   * Verifica se o contexto tem permissão para executar uma ferramenta
   */
  authorize(context: SecurityContext, toolName: string): boolean {
    // Se houver allowedTools específicos, usar essa lista
    if (context.allowedTools.length > 0) {
      return context.allowedTools.includes(toolName);
    }

    // Caso contrário, usar as permissões baseadas em role
    const allowedTools = AuthorizationService.TOOL_PERMISSIONS[context.role];
    return allowedTools.includes(toolName);
  }

  /**
   * Retorna a lista de ferramentas permitidas para um contexto
   */
  getAllowedTools(context: SecurityContext): string[] {
    if (context.allowedTools.length > 0) {
      return context.allowedTools;
    }
    return AuthorizationService.TOOL_PERMISSIONS[context.role];
  }

  /**
   * Verifica se o contexto tem uma role específica
   */
  hasRole(context: SecurityContext, role: UserRole): boolean {
    return context.role === role;
  }

  /**
   * Verifica se o contexto tem permissão de administrador
   */
  isAdmin(context: SecurityContext): boolean {
    return this.hasRole(context, UserRole.ADMIN);
  }

  /**
   * Retorna todas as ferramentas disponíveis por role
   */
  static getToolsByRole(role: UserRole): string[] {
    return AuthorizationService.TOOL_PERMISSIONS[role];
  }
}
