# 🔄 Guia de Migração - v1.x → v2.0.0

## ⚠️ BREAKING CHANGES

A versão 2.0.0 introduz **segurança obrigatória em produção**. Este guia ajuda você a migrar seu servidor MCP existente.

---

## 📋 O Que Mudou?

### Antes (v1.x)
```bash
# .env
EVOLUTION_API_URL=https://api.example.com
EVOLUTION_API_KEY=your_key
```

Servidor rodava **sem autenticação**, qualquer um podia acessar.

### Depois (v2.0.0)
```bash
# .env
SECURITY_ENABLED=true  # ← NOVO
MCP_API_KEY=mcp_abc123...  # ← NOVO
EVOLUTION_API_URL=https://api.example.com
EVOLUTION_API_KEY=your_key
```

Servidor exige **API Key** para acesso.

---

## 🚀 Migração Passo a Passo

### Opção 1: Desenvolvimento Local (Rápido)

Se você está **apenas desenvolvendo/testando localmente**:

```bash
# Adicionar ao .env
echo "SECURITY_ENABLED=false" >> .env

# Recompilar
npm run build

# Iniciar
npm start
```

✅ **Pronto!** Seu servidor funciona como antes.

⚠️ **IMPORTANTE**: Nunca use `SECURITY_ENABLED=false` em produção!

---

### Opção 2: Produção com Segurança (Recomendado)

Se você vai **colocar em produção** ou quer **proteger seu servidor**:

#### Passo 1: Gerar API Key

```bash
node scripts/manage-keys.js generate admin "My Production Key"
```

Output:
```
✅ Nova API Key gerada com sucesso!

Key: mcp_5156bae5427f520025f25e90cc38b0e0bc455ac30c07b1d80b061066066f6570
Role: admin
Description: My Production Key
Rate Limit: 200 requisições/minuto

📋 Para usar esta key, adicione ao .env:
MCP_API_KEY=mcp_5156bae5427f520025f25e90cc38b0e0bc455ac30c07b1d80b061066066f6570
```

#### Passo 2: Adicionar ao .env

```bash
# Copiar a key gerada
echo "SECURITY_ENABLED=true" >> .env
echo "MCP_API_KEY=mcp_5156bae5427f520025f25e90cc38b0e0bc455ac30c07b1d80b061066066f6570" >> .env
```

#### Passo 3: Recompilar

```bash
npm run build
```

#### Passo 4: Atualizar Cliente MCP

**Claude Desktop** (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "evolution-api": {
      "command": "node",
      "args": ["/path/to/mcp-evolution-api/dist/index.js"],
      "env": {
        "MCP_API_KEY": "mcp_5156bae5427f520025f25e90cc38b0e0bc455ac30c07b1d80b061066066f6570",
        "SECURITY_ENABLED": "true",
        "EVOLUTION_API_URL": "https://api.example.com",
        "EVOLUTION_API_KEY": "your_evolution_key"
      }
    }
  }
}
```

**VS Code** (`.vscode/mcp.json`):

```json
{
  "mcpServers": {
    "evolution-api": {
      "startCommand": "node /path/to/dist/index.js",
      "env": {
        "MCP_API_KEY": "mcp_5156bae5427f520025f25e90cc38b0e0bc455ac30c07b1d80b061066066f6570",
        "SECURITY_ENABLED": "true"
      }
    }
  }
}
```

#### Passo 5: Iniciar e Testar

```bash
npm start
```

Output esperado:
```
🔒 [Security] Sistema de segurança HABILITADO
   - Rate Limit: 100 req/60000ms
   - Audit Log: ATIVO
   - API Keys configuradas: 1
🚀 Evolution API MCP Server v2.0.0 rodando...
🔒 Segurança habilitada - API Key obrigatória
```

---

## 🐳 Migração com Docker

### Atualizar docker-compose.yml

```yaml
# docker-compose.yml
version: '3.8'

services:
  mcp-server:
    build: .
    environment:
      - SECURITY_ENABLED=true  # ← NOVO
      - MCP_API_KEY=${MCP_API_KEY}  # ← NOVO
      - EVOLUTION_API_URL=${EVOLUTION_API_URL}
      - EVOLUTION_API_KEY=${EVOLUTION_API_KEY}
      - RATE_LIMIT_MAX_REQUESTS=100  # ← OPCIONAL
      - AUDIT_LOG_ENABLED=true  # ← OPCIONAL
    volumes:
      - ./logs:/app/logs  # ← Para persistir audit logs
```

### Rebuild

```bash
docker-compose down
docker-compose build
docker-compose up -d
```

---

## ☁️ Migração no Azure

Se você já tem o servidor rodando no Azure:

### Opção 1: Via Portal Azure

1. Acesse **App Services** → Sua Web App
2. Vá em **Configuration** → **Application settings**
3. Adicione:
   - `SECURITY_ENABLED` = `true`
   - `MCP_API_KEY` = `mcp_sua_key_gerada`
4. Clique em **Save**
5. Reinicie o App Service

### Opção 2: Via Azure CLI

```bash
az webapp config appsettings set \
  --name $WEBAPP_NAME \
  --resource-group $RESOURCE_GROUP \
  --settings \
    SECURITY_ENABLED=true \
    MCP_API_KEY=mcp_sua_key_gerada

az webapp restart \
  --name $WEBAPP_NAME \
  --resource-group $RESOURCE_GROUP
```

### Opção 3: Via GitHub Actions

Adicione os secrets no GitHub:

1. **Settings** → **Secrets and variables** → **Actions**
2. Adicione `MCP_API_KEY` com sua key gerada
3. O workflow `azure-deploy.yml` já está configurado para usar

---

## 🔐 Criando Múltiplas Keys para Times

Se você tem **múltiplos clientes/times** usando o servidor:

```bash
# Key para admins
node scripts/manage-keys.js generate admin "Admin Team"

# Key para aplicações
node scripts/manage-keys.js generate user "Chatbot App"

# Key para monitoring
node scripts/manage-keys.js generate readonly "Monitoring System"

# Listar todas
node scripts/manage-keys.js list

# Exportar para MCP_API_KEYS
node scripts/manage-keys.js export
```

Output do export:
```bash
📋 Adicione ao seu .env:

MCP_API_KEYS='[{"key":"mcp_admin123...","role":"admin",...},{"key":"mcp_user456...","role":"user",...}]'
```

---

## 🧪 Testando a Migração

### 1. Testar Sem Key (Deve Falhar)

```bash
# Remover temporariamente a key
unset MCP_API_KEY

# Tentar iniciar
npm start
```

Esperado: Erro de autenticação nas chamadas.

### 2. Testar Com Key (Deve Funcionar)

```bash
# Exportar a key
export MCP_API_KEY=mcp_sua_key

# Iniciar
npm start
```

Esperado: Servidor inicia normalmente com segurança ativa.

### 3. Verificar Logs de Auditoria

```bash
# Fazer algumas operações
# ...

# Ver logs
cat logs/audit/audit-$(date +%Y-%m-%d).jsonl | jq .
```

---

## ❓ Perguntas Frequentes

### 1. **Posso usar sem segurança em produção?**
   
**NÃO.** A segurança existe para proteger:
- Acesso não autorizado
- Abuso de recursos
- Custos excessivos com Evolution API
- Dados sensíveis vazados

### 2. **Minha aplicação parou de funcionar após atualizar**

Verifique:
```bash
# 1. .env tem SECURITY_ENABLED?
grep SECURITY_ENABLED .env

# 2. .env tem MCP_API_KEY?
grep MCP_API_KEY .env

# 3. Cliente MCP tem a key configurada?
# Verificar claude_desktop_config.json ou .vscode/mcp.json
```

### 3. **Como voltar para v1.x temporariamente?**

```bash
git checkout v1.1.0
npm install
npm run build
npm start
```

Mas **recomendamos migrar para v2.0.0**.

### 4. **Perdi minha API Key, como recuperar?**

```bash
# Listar keys mascaradas
node scripts/manage-keys.js list

# Ou regenerar nova key
node scripts/manage-keys.js generate admin "Nova Key"
```

### 5. **Rate limit muito baixo, como aumentar?**

```bash
# .env
RATE_LIMIT_MAX_REQUESTS=500  # Aumentar de 100 para 500
RATE_LIMIT_WINDOW_MS=60000   # Por minuto
```

---

## 📚 Recursos Adicionais

- 📖 [Guia Completo de Segurança](SECURITY.md)
- 📖 [Quick Reference](SECURITY-QUICKREF.md)
- 📖 [Changelog v2.0.0](CHANGELOG.md)

---

## 💬 Precisa de Ajuda?

- **Issues**: https://github.com/seu-usuario/mcp-evolution-api/issues
- **Discussões**: https://github.com/seu-usuario/mcp-evolution-api/discussions

---

**✅ Migração Completa!** Seu servidor agora está seguro e protegido.
