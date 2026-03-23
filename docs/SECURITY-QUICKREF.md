# 🔒 Security Quick Reference

## Status da Segurança

```bash
# Verificar se segurança está habilitada
grep SECURITY_ENABLED .env

# Ver logs de auditoria de hoje
tail -f logs/audit/audit-$(date +%Y-%m-%d).jsonl
```

## Gerenciamento de API Keys

### Gerar Nova Key

```bash
# Admin (acesso total)
node scripts/manage-keys.js generate admin "Description"

# User (não pode criar instâncias)
node scripts/manage-keys.js generate user "Description"

# Readonly (apenas leitura)
node scripts/manage-keys.js generate readonly "Description"
```

### Com IP Whitelist

```bash
node scripts/manage-keys.js generate admin "Production" --ips=10.0.0.1,192.168.1.100
```

### Listar e Remover

```bash
# Listar todas as keys (mascaradas)
node scripts/manage-keys.js list

# Remover por índice
node scripts/manage-keys.js remove 1

# Exportar para MCP_API_KEYS
node scripts/manage-keys.js export
```

## Configuração Rápida

### Desenvolvimento (Sem Segurança)

```bash
# .env
SECURITY_ENABLED=false
EVOLUTION_API_URL=http://localhost:8080
EVOLUTION_API_KEY=your_evo_key
```

### Produção (Com Segurança)

```bash
# .env
SECURITY_ENABLED=true
MCP_API_KEY=mcp_abc123def456...
EVOLUTION_API_URL=https://api.production.com
EVOLUTION_API_KEY=your_evo_key

# Rate limiting
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_MS=60000

# Audit logging
AUDIT_LOG_ENABLED=true
```

## Permissões por Role

| Operação | ADMIN | USER | READONLY |
|----------|-------|------|----------|
| create_instance | ✅ | ❌ | ❌ |
| list_instances | ✅ | ✅ | ✅ |
| get_instance_info | ✅ | ✅ | ✅ |
| get_connection_state | ✅ | ✅ | ✅ |
| get_qr_code | ✅ | ✅ | ❌ |
| send_text_message | ✅ | ✅ | ❌ |
| send_media_message | ✅ | ✅ | ❌ |

## Erros Comuns

### API Key Inválida

**Erro**: `API Key inválida`

**Solução**: 
```bash
# Verificar se a key está correta
node scripts/manage-keys.js list

# Regenerar se necessário
node scripts/manage-keys.js generate admin "New Key"
```

### Rate Limit Excedido

**Erro**: `Rate limit excedido. Tente novamente em 45s`

**Solução**: 
- Aguardar o tempo especificado
- Ou aumentar o limite: `RATE_LIMIT_MAX_REQUESTS=200`

### Sem Permissão

**Erro**: `Sem permissão para executar 'create_instance'. Role 'user' não tem acesso`

**Solução**: Usar uma key com role ADMIN

### IP Não Autorizado

**Erro**: `IP 192.168.1.50 não autorizado para esta API Key`

**Solução**: Adicionar IP ao whitelist da key

## Audit Logs

```bash
# Ver logs de hoje
cat logs/audit/audit-$(date +%Y-%m-%d).jsonl | jq .

# Contar operações por ferramenta
jq -s 'group_by(.tool) | map({tool: .[0].tool, count: length})' logs/audit/*.jsonl

# Ver apenas falhas
grep '"success":false' logs/audit/*.jsonl | jq .

# Ver por usuário (API key)
grep '"apiKey":"mcp_abc1"' logs/audit/*.jsonl | jq .
```

## Cliente MCP (Claude Desktop)

```json
{
  "mcpServers": {
    "evolution-api": {
      "command": "node",
      "args": ["/path/to/dist/index.js"],
      "env": {
        "MCP_API_KEY": "mcp_your_key_here",
        "SECURITY_ENABLED": "true",
        "EVOLUTION_API_URL": "https://api.com",
        "EVOLUTION_API_KEY": "evo_key"
      }
    }
  }
}
```

## Docker

```bash
docker run -d \
  -e SECURITY_ENABLED=true \
  -e MCP_API_KEY=mcp_key \
  -e EVOLUTION_API_URL=https://api.com \
  -e EVOLUTION_API_KEY=evo_key \
  -v $(pwd)/logs:/app/logs \
  mcp-evolution-api
```

## Azure Web App

```bash
az webapp config appsettings set \
  --name $WEBAPP_NAME \
  --resource-group $RESOURCE_GROUP \
  --settings \
    SECURITY_ENABLED=true \
    MCP_API_KEY=mcp_production_key \
    RATE_LIMIT_MAX_REQUESTS=200
```

## Checklist Produção

- [ ] `SECURITY_ENABLED=true`
- [ ] API Keys geradas
- [ ] Keys de dev removidas
- [ ] Rate limiting configurado
- [ ] Audit logging habilitado
- [ ] `.env` não commitado
- [ ] `.mcp-keys.json` no `.gitignore`
- [ ] Logs sendo monitorados

📖 **Documentação Completa**: [SECURITY.md](SECURITY.md)
