# Azure Quick Start - 5 Minutos ⚡

Deploy seu MCP Evolution API na Azure em 5 minutos!

## Pré-requisitos

- ✅ Azure CLI instalado
- ✅ Conta Azure ativa
- ✅ Git configurado

## Método 1: Setup Automático (Recomendado) 🚀

### Passo 1: Clone e Configure

```bash
# Clone o repositório
git clone <seu-repositorio>
cd mcp-evolution-api

# Torne o script executável
chmod +x azure-helper.sh
```

### Passo 2: Crie os Recursos Azure

```bash
# Executa setup interativo
./azure-helper.sh create
```

O script vai perguntar:
- Nome do Resource Group (padrão: `rg-mcp-evolution-api`)
- Nome do ACR (deve ser único, ex: `mcpevolutionapi123`)
- Nome do Web App (deve ser único, ex: `mcp-evolution-api-123`)
- Região (padrão: `brazilsouth`)

⏱️ **Tempo estimado**: 3-5 minutos

### Passo 3: Configure GitHub Actions

```bash
# Cria Service Principal e mostra instruções
./azure-helper.sh github
```

Copie os secrets mostrados e adicione no GitHub:
1. Vá para: `Settings` → `Secrets and variables` → `Actions`
2. Adicione cada secret mostrado

### Passo 4: Deploy!

**Opção A - Deploy Automático (Recomendado)**:
```bash
git push origin main  # Deploy automático via GitHub Actions
```

**Opção B - Deploy Manual**:
```bash
./azure-helper.sh deploy
```

### Passo 5: Acesse sua App

```bash
# URL será mostrada, ou execute:
echo "https://$(cat .azure-resources | grep WEBAPP_NAME | cut -d'=' -f2).azurewebsites.net"
```

## Método 2: Via Makefile 🛠️

```bash
# 1. Setup Azure
make azure-setup

# 2. Configurar GitHub
make azure-github

# 3. Deploy
make azure-deploy

# 4. Ver logs
make azure-logs
```

## Método 3: Manual Completo 📝

```bash
# Variáveis
RESOURCE_GROUP="rg-mcp-evolution"
ACR_NAME="mcpevolutionapi"
WEBAPP_NAME="mcp-evolution-api"
LOCATION="brazilsouth"

# 1. Login
az login

# 2. Criar Resource Group
az group create --name $RESOURCE_GROUP --location $LOCATION

# 3. Criar ACR
az acr create --resource-group $RESOURCE_GROUP --name $ACR_NAME --sku Basic --admin-enabled true

# 4. Criar App Service Plan
az appservice plan create --name asp-mcp --resource-group $RESOURCE_GROUP --is-linux --sku B1

# 5. Criar Web App
az webapp create --resource-group $RESOURCE_GROUP --plan asp-mcp --name $WEBAPP_NAME --deployment-container-image-name nginx

# 6. Configurar ACR Integration
ACR_USERNAME=$(az acr credential show --name $ACR_NAME --query username --output tsv)
ACR_PASSWORD=$(az acr credential show --name $ACR_NAME --query passwords[0].value --output tsv)
ACR_LOGIN_SERVER=$(az acr show --name $ACR_NAME --query loginServer --output tsv)

az webapp config container set \
  --name $WEBAPP_NAME \
  --resource-group $RESOURCE_GROUP \
  --docker-custom-image-name $ACR_LOGIN_SERVER/mcp-evolution-api:latest \
  --docker-registry-server-url https://$ACR_LOGIN_SERVER \
  --docker-registry-server-user $ACR_USERNAME \
  --docker-registry-server-password $ACR_PASSWORD

# 7. Configurar variáveis
az webapp config appsettings set \
  --name $WEBAPP_NAME \
  --resource-group $RESOURCE_GROUP \
  --settings \
    EVOLUTION_API_URL="<sua-url>" \
    EVOLUTION_API_KEY="<sua-chave>" \
    WEBSITES_PORT="3000"

# 8. Build e Deploy
docker build -t mcp-evolution-api:latest .
az acr login --name $ACR_NAME
docker tag mcp-evolution-api:latest $ACR_LOGIN_SERVER/mcp-evolution-api:latest
docker push $ACR_LOGIN_SERVER/mcp-evolution-api:latest
az webapp restart --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP
```

## Verificação

### Ver Logs

```bash
# Método 1
make azure-logs

# Método 2
./azure-helper.sh logs

# Método 3
az webapp log tail --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP
```

### Testar a App

```bash
# Health check
curl -I https://$WEBAPP_NAME.azurewebsites.net

# Testar API (se estiver rodando HTTP server)
curl https://$WEBAPP_NAME.azurewebsites.net/health
```

### Ver Status

```bash
# Ver tudo
make azure-status

# OU individual
az webapp show --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP --query state
az acr repository list --name $ACR_NAME
```

## Comandos Úteis

```bash
# Ver custos do mês
az consumption usage list --start-date $(date -d "1 month ago" +%Y-%m-01) --end-date $(date +%Y-%m-%d)

# Restart do Web App
az webapp restart --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP

# Stop do Web App (economizar custos)
az webapp stop --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP

# Start do Web App
az webapp start --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP

# Ver últimas 50 linhas de log
az webapp log tail --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP | tail -50
```

## Troubleshooting Rápido

### Container não inicia

```bash
# 1. Ver logs
az webapp log tail --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP

# 2. Verificar variáveis
az webapp config appsettings list --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP

# 3. Verificar se porta está correta
az webapp config appsettings set --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP --settings WEBSITES_PORT="3000"
```

### Erro de autenticação ACR

```bash
# Reconfigurar credenciais
ACR_USERNAME=$(az acr credential show --name $ACR_NAME --query username --output tsv)
ACR_PASSWORD=$(az acr credential show --name $ACR_NAME --query passwords[0].value --output tsv)

az webapp config container set \
  --name $WEBAPP_NAME \
  --resource-group $RESOURCE_GROUP \
  --docker-registry-server-user $ACR_USERNAME \
  --docker-registry-server-password $ACR_PASSWORD
```

### Deploy não funcionando

```bash
# 1. Verificar se imagem existe no ACR
az acr repository show-tags --name $ACR_NAME --repository mcp-evolution-api

# 2. Force pull da última imagem
az webapp config container set \
  --name $WEBAPP_NAME \
  --resource-group $RESOURCE_GROUP \
  --docker-custom-image-name $ACR_LOGIN_SERVER/mcp-evolution-api:latest

# 3. Restart
az webapp restart --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP
```

## Próximos Passos

- 📖 [Documentação Completa Azure](AZURE-DEPLOY.md)
- 🔍 [Azure Cheat Sheet](AZURE-CHEATSHEET.md)
- 🔐 [Configurar GitHub Secrets](GITHUB-SECRETS.md)
- 🌐 [Adicionar Custom Domain](AZURE-DEPLOY.md#custom-domain--ssl)
- 📊 [Configurar Monitoring](AZURE-DEPLOY.md#monitoramento)

## Custos

Com a configuração básica (B1):
- **~R$ 70-100/mês** incluindo ACR e Web App

Para economizar:
```bash
# Para o Web App quando não estiver usando
az webapp stop --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP
```

## Deletar Tudo

Se quiser remover todos os recursos:

```bash
# Via helper (interativo)
./azure-helper.sh delete

# Via Makefile
make azure-delete

# Manual
az group delete --name $RESOURCE_GROUP --yes
```

---

**Pronto!** 🎉 Sua aplicação está rodando na Azure!

**Dúvidas?** Consulte a [documentação completa](AZURE-DEPLOY.md) ou abra uma issue.
