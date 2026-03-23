# 🔒 Guia de Segurança - MCP Evolution API Server

## Visão Geral

O servidor MCP Evolution API v2.0+ implementa **múltiplas camadas de segurança** para proteger suas operações de WhatsApp contra acessos não autorizados, abuso e ataques comuns.

## 🛡️ Camadas de Segurança Implementadas

### 1. **Autenticação via API Keys**
- Sistema de tokens seguros para identificação de clientes
- Keys geradas com `crypto.randomBytes(32)` (256 bits)
- Formato: `mcp_<64_caracteres_hex>`

### 2. **Autorização Baseada em Roles (RBAC)**
- **ADMIN**: Acesso total (criar instâncias, enviar mensagens, etc.)
- **USER**: Operações comuns (enviar mensagens, consultar status)
- **READONLY**: Apenas leitura (listagem e consulta)

### 3. **Rate Limiting**
- Proteção contra abuso e DDoS
- Configurável por API key
- Default: 100 requisições/minuto

### 4. **Audit Logging**
- Registro completo de todas as operações
- Logs em formato JSONL para fácil análise
- Rastreabilidade de ações por usuário

### 5. **Input Validation & Sanitization**
- Validação rigorosa de todos os inputs
- Proteção contra injection attacks
- Sanitização automática de dados sensíveis

### 6. **IP Whitelist** (Opcional)
- Restrição de acesso por endereço IP
- Configurável por API key
- Ideal para ambientes de produção

---

## 📖 Guia de Configuração

### Desenvolvimento Local (Sem Segurança)

Para desenvolvimento local, você pode desabilitar a segurança:

```bash
# .env
SECURITY_ENABLED=false
EVOLUTION_API_URL=http://localhost:8080
EVOLUTION_API_KEY=your_evolution_api_key
```

⚠️ **AVISO**: Nunca desabilite a segurança em produção!

### Produção (Com Segurança)

#### Passo 1: Gerar API Keys

Use o script CLI para gerar keys seguras:

```bash
# Gerar uma key de admin
node scripts/manage-keys.js generate admin "Production Admin Key"

# Gerar uma key de user com IP whitelist
node scripts/manage-keys.js generate user "Chatbot Key" --ips=10.0.0.1,10.0.0.2

# Gerar uma key readonly para monitoring
node scripts/manage-keys.js generate readonly "Monitoring Key" --max-requests=50
```

#### Passo 2: Configurar .env

```bash
# .env
SECURITY_ENABLED=true

# Opção 1: Uma única API key simples
MCP_API_KEY=mcp_abc123def456...

# Opção 2: Múltiplas keys com configuração avançada
MCP_API_KEYS='[{"key":"mcp_admin123...","role":"admin","description":"Admin key","rateLimit":{"maxRequests":200,"windowMs":60000}},{"key":"mcp_user456...","role":"user","description":"User key","rateLimit":{"maxRequests":100,"windowMs":60000}}]'

# Rate limiting global
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_MS=60000

# Audit logging
AUDIT_LOG_ENABLED=true
AUDIT_LOG_SUCCESSFUL=true
AUDIT_LOG_FAILED=true
```

#### Passo 3: Configurar Cliente MCP

Para clientes MCP (Claude Desktop, VS Code, etc.):

##### Claude Desktop

```json
{
  "mcpServers": {
    "evolution-api": {
      "command": "node",
      "args": ["/path/to/mcp-evolution-api/dist/index.js"],
      "env": {
        "MCP_API_KEY": "mcp_your_api_key_here",
        "EVOLUTION_API_URL": "https://your-evolution-api.com",
        "EVOLUTION_API_KEY": "your_evolution_api_key",
        "SECURITY_ENABLED": "true"
      }
    }
  }
}
```

##### VS Code (.vscode/mcp.json)

```json
{
  "mcpServers": {
    "evolution-api": {
      "startCommand": "node /path/to/mcp-evolution-api/dist/index.js",
      "env": {
        "MCP_API_KEY": "mcp_your_api_key_here"
      }
    }
  }
}
```

---

## 🔐 Permissões por Role

| Ferramenta | ADMIN | USER | READONLY |
|-----------|-------|------|----------|
| `create_instance` | ✅ | ❌ | ❌ |
| `list_instances` | ✅ | ✅ | ✅ |
| `get_instance_info` | ✅ | ✅ | ✅ |
| `get_connection_state` | ✅ | ✅ | ✅ |
| `get_qr_code` | ✅ | ✅ | ❌ |
| `send_text_message` | ✅ | ✅ | ❌ |
| `send_media_message` | ✅ | ✅ | ❌ |

---

## 📊 Audit Logs

Os logs de auditoria são gravados em `./logs/audit/audit-YYYY-MM-DD.jsonl`:

```json
{
  "timestamp": "2024-03-23T10:30:45.123Z",
  "apiKey": "mcp_abc1...xyz9",
  "role": "user",
  "tool": "send_text_message",
  "arguments": {
    "instanceName": "my-instance",
    "number": "5511999999999",
    "text": "Hello"
  },
  "ipAddress": "10.0.0.1",
  "success": true,
  "executionTime": 1250
}
```

### Analisar Logs

```bash
# Ver logs de hoje
tail -f ./logs/audit/audit-$(date +%Y-%m-%d).jsonl

# Buscar operações falhadas
grep '"success":false' ./logs/audit/*.jsonl

# Contar requisições por ferramenta
jq -s 'group_by(.tool) | map({tool: .[0].tool, count: length})' ./logs/audit/*.jsonl
```

---

## 🚨 Tratamento de Erros de Segurança

### API Key Inválida

```json
{
  "error": {
    "code": "InvalidRequest",
    "message": "API Key inválida"
  }
}
```

**Solução**: Verifique se a key está correta e cadastrada.

### Rate Limit Excedido

```json
{
  "error": {
    "code": "InvalidRequest",
    "message": "Rate limit excedido. Tente novamente em 45s"
  }
}
```

**Solução**: Aguarde o tempo especificado ou aumente o limite da sua API key.

### Permissão Negada

```json
{
  "error": {
    "code": "InvalidRequest",
    "message": "Sem permissão para executar 'create_instance'. Role 'user' não tem acesso"
  }
}
```

**Solução**: Use uma API key com role adequada ou solicite ao admin.

### IP Não Autorizado

```json
{
  "error": {
    "code": "InvalidRequest",
    "message": "IP 192.168.1.50 não autorizado para esta API Key"
  }
}
```

**Solução**: Adicione o IP ao whitelist da key ou use de um IP autorizado.

---

## 🔧 Comandos Úteis

### Gerenciar API Keys

```bash
# Gerar nova key
node scripts/manage-keys.js generate <role> "<description>"

# Listar todas as keys (mascaradas)
node scripts/manage-keys.js list

# Remover uma key
node scripts/manage-keys.js remove <index|key>

# Exportar keys para .env
node scripts/manage-keys.js export

# Ver ajuda
node scripts/manage-keys.js help
```

### Testar Segurança

```bash
# Testar com key válida
MCP_API_KEY=mcp_valid_key npm start

# Testar sem key (deve falhar se SECURITY_ENABLED=true)
unset MCP_API_KEY && npm start

# Verificar logs de auditoria
cat ./logs/audit/audit-$(date +%Y-%m-%d).jsonl | jq .
```

---

## 🌐 Deploy em Produção

### Azure Web App

As variáveis de ambiente de segurança já estão configuradas no workflow de deploy:

```bash
# Configurar via Azure CLI
az webapp config appsettings set \
  --name $WEBAPP_NAME \
  --resource-group $RESOURCE_GROUP \
  --settings \
    SECURITY_ENABLED=true \
    MCP_API_KEY=mcp_your_production_key \
    RATE_LIMIT_MAX_REQUESTS=200
```

### Docker

```bash
# Build com segurança habilitada
docker build -t mcp-evolution-api .

# Run com configuração segura
docker run -d \
  -e SECURITY_ENABLED=true \
  -e MCP_API_KEY=mcp_your_key \
  -e EVOLUTION_API_URL=https://api.com \
  -e EVOLUTION_API_KEY=evo_key \
  -p 3000:3000 \
  mcp-evolution-api
```

---

## ✅ Checklist de Segurança

Antes de colocar em produção:

- [ ] `SECURITY_ENABLED=true` configurado
- [ ] API Keys geradas com `scripts/manage-keys.js`
- [ ] Keys de desenvolvimento removidas
- [ ] Rate limiting configurado apropriadamente
- [ ] Audit logging habilitado
- [ ] IP whitelist configurado (se aplicável)
- [ ] Logs sendo monitorados
- [ ] `.env` não commitado no git
- [ ] `.mcp-keys.json` no `.gitignore`
- [ ] Documentação de keys compartilhada com time de forma segura

---

## 🆘 Suporte

- Issues: https://github.com/seu-usuario/mcp-evolution-api/issues
- Documentação: [README.md](../README.md)
- Exemplos: [docs/EXAMPLES.md](./EXAMPLES.md)

---

## 📄 Licença

MIT License - veja [LICENSE](../LICENSE) para detalhes.
