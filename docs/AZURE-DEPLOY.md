# Azure Web App Deployment Guide

Este guia explica como configurar o deploy automático do MCP Evolution API para Azure Web App usando containers.

## 🚀 Início Rápido (Método Automatizado)

A forma mais rápida de configurar e fazer deploy é usando o script helper:

```bash
# Torna o script executável (se necessário)
chmod +x azure-helper.sh

# Inicia o menu interativo
./azure-helper.sh menu

# OU use comandos diretos:
./azure-helper.sh create   # Cria todos os recursos Azure
./azure-helper.sh github   # Configura GitHub Actions
./azure-helper.sh deploy   # Faz deploy manual
```

### Usando Makefile

Se preferir, use os comandos do Makefile:

```bash
make azure-setup      # Configura recursos Azure
make azure-github     # Configura GitHub Actions
make azure-deploy     # Deploy manual
make azure-logs       # Ver logs
make azure-status     # Status dos recursos
```

---

## 📋 Método Manual (Passo a Passo)

Se preferir configurar manualmente ou entender cada etapa, continue lendo.

## Pré-requisitos

1. **Conta Azure** com permissões para criar recursos
2. **Azure CLI** instalado localmente
3. **Repositório GitHub** com acesso de administrador

## Recursos Azure Necessários

### 1. Azure Container Registry (ACR)

Crie um Azure Container Registry para armazenar as imagens Docker:

```bash
# Defina variáveis
RESOURCE_GROUP="rg-mcp-evolution-api"
ACR_NAME="mcpevolutionapi"  # Deve ser único globalmente
LOCATION="brazilsouth"

# Crie o Resource Group
az group create \
  --name $RESOURCE_GROUP \
  --location $LOCATION

# Crie o Azure Container Registry
az acr create \
  --resource-group $RESOURCE_GROUP \
  --name $ACR_NAME \
  --sku Basic \
  --admin-enabled true
```

### 2. Azure Web App for Containers

Crie um App Service Plan e Web App:

```bash
WEBAPP_NAME="mcp-evolution-api"  # Deve ser único globalmente
APP_SERVICE_PLAN="asp-mcp-evolution"

# Crie o App Service Plan (Linux)
az appservice plan create \
  --name $APP_SERVICE_PLAN \
  --resource-group $RESOURCE_GROUP \
  --is-linux \
  --sku B1

# Crie o Web App
az webapp create \
  --resource-group $RESOURCE_GROUP \
  --plan $APP_SERVICE_PLAN \
  --name $WEBAPP_NAME \
  --deployment-container-image-name $ACR_NAME.azurecr.io/mcp-evolution-api:latest
```

### 3. Configurar ACR Integration

Configure o Web App para usar o ACR:

```bash
# Obtenha as credenciais do ACR
ACR_USERNAME=$(az acr credential show --name $ACR_NAME --query username --output tsv)
ACR_PASSWORD=$(az acr credential show --name $ACR_NAME --query passwords[0].value --output tsv)

# Configure o Web App para usar o ACR
az webapp config container set \
  --name $WEBAPP_NAME \
  --resource-group $RESOURCE_GROUP \
  --docker-custom-image-name $ACR_NAME.azurecr.io/mcp-evolution-api:latest \
  --docker-registry-server-url https://$ACR_NAME.azurecr.io \
  --docker-registry-server-user $ACR_USERNAME \
  --docker-registry-server-password $ACR_PASSWORD
```

## Configuração GitHub Secrets

Configure os seguintes secrets no GitHub (Settings → Secrets and variables → Actions):

### 1. AZURE_CREDENTIALS

Crie um Service Principal para autenticação:

```bash
# Obtenha o Subscription ID
SUBSCRIPTION_ID=$(az account show --query id --output tsv)

# Crie o Service Principal
az ad sp create-for-rbac \
  --name "github-actions-mcp-evolution" \
  --role contributor \
  --scopes /subscriptions/$SUBSCRIPTION_ID/resourceGroups/$RESOURCE_GROUP \
  --sdk-auth
```

Copie todo o JSON retornado e adicione como secret `AZURE_CREDENTIALS`.

### 2. ACR_NAME

```bash
# Valor: nome do seu Azure Container Registry
ACR_NAME="mcpevolutionapi"
```

### 3. AZURE_WEBAPP_NAME

```bash
# Valor: nome do seu Web App
AZURE_WEBAPP_NAME="mcp-evolution-api"
```

### 4. AZURE_RESOURCE_GROUP

```bash
# Valor: nome do Resource Group
AZURE_RESOURCE_GROUP="rg-mcp-evolution-api"
```

### 5. EVOLUTION_API_URL

```bash
# Valor: URL da Evolution API
EVOLUTION_API_URL="http://4.228.64.198"
```

### 6. EVOLUTION_API_KEY

```bash
# Valor: Chave de API da Evolution API
EVOLUTION_API_KEY="sua-chave-api-aqui"
```

## Permissões Adicionais

Conceda permissões ao Service Principal para acessar o ACR:

```bash
# Obtenha o Client ID do Service Principal
SP_CLIENT_ID=$(az ad sp list --display-name "github-actions-mcp-evolution" --query [0].appId --output tsv)

# Obtenha o Resource ID do ACR
ACR_RESOURCE_ID=$(az acr show --name $ACR_NAME --query id --output tsv)

# Atribua a role AcrPush
az role assignment create \
  --assignee $SP_CLIENT_ID \
  --role AcrPush \
  --scope $ACR_RESOURCE_ID
```

## Estrutura da Pipeline

A pipeline `.github/workflows/azure-deploy.yml` executa:

1. **Checkout** do código
2. **Azure Login** usando credenciais do Service Principal
3. **Login no ACR** para push de imagens
4. **Build da imagem Docker** com cache otimizado
5. **Push para ACR** com tags adequadas
6. **Deploy no Web App** usando a imagem mais recente
7. **Configuração de variáveis** de ambiente
8. **Restart do Web App** para aplicar mudanças
9. **Verificação** de status do deploy

## Triggers da Pipeline

A pipeline é executada:

- ✅ Push para branch `main`
- ✅ Criação de tags `v*.*.*` (ex: v1.0.0)
- ✅ Manualmente via workflow_dispatch

## Monitoramento

### Verificar status do deploy

```bash
# Ver logs do Web App
az webapp log tail \
  --name $WEBAPP_NAME \
  --resource-group $RESOURCE_GROUP

# Verificar saúde do container
az webapp show \
  --name $WEBAPP_NAME \
  --resource-group $RESOURCE_GROUP \
  --query state
```

### Acessar a aplicação

Após o deploy bem-sucedido, acesse:

```
https://<WEBAPP_NAME>.azurewebsites.net
```

## Troubleshooting

### Erro de autenticação no ACR

```bash
# Verifique as credenciais do ACR
az acr credential show --name $ACR_NAME

# Reconfigure no Web App
az webapp config container set \
  --name $WEBAPP_NAME \
  --resource-group $RESOURCE_GROUP \
  --docker-registry-server-url https://$ACR_NAME.azurecr.io \
  --docker-registry-server-user <username> \
  --docker-registry-server-password <password>
```

### Container não inicia

```bash
# Verifique os logs
az webapp log tail --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP

# Verifique as configurações
az webapp config appsettings list --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP
```

### Porta incorreta

Certifique-se de que `WEBSITES_PORT=3000` está configurado:

```bash
az webapp config appsettings set \
  --name $WEBAPP_NAME \
  --resource-group $RESOURCE_GROUP \
  --settings WEBSITES_PORT="3000"
```

## Custos Estimados

Com os recursos configurados neste guia:

- **App Service Plan B1**: ~R$ 50-70/mês
- **Azure Container Registry Basic**: ~R$ 20-30/mês
- **Transferência de dados**: Variável

**Total estimado**: ~R$ 70-100/mês

## Próximos Passos

1. **Custom Domain**: Configure um domínio personalizado
2. **SSL/TLS**: Adicione certificado SSL gratuito
3. **Application Insights**: Configure monitoramento e telemetria
4. **Scaling**: Configure autoscaling baseado em métricas
5. **Backup**: Configure backup automático do Web App

## Segurança

### Melhores práticas implementadas:

✅ Service Principal com permissões mínimas  
✅ Secrets armazenados no GitHub Secrets  
✅ ACR com autenticação habilitada  
✅ HTTPS habilitado por padrão no Web App  
✅ Variáveis de ambiente protegidas  

### Recomendações adicionais:

- Habilite Azure Key Vault para secrets
- Configure Azure Front Door para CDN e WAF
- Implemente Azure Monitor para alertas
- Use Managed Identity quando possível

## Comandos Úteis

```bash
# Ver todas as imagens no ACR
az acr repository list --name $ACR_NAME --output table

# Ver tags de uma imagem
az acr repository show-tags --name $ACR_NAME --repository mcp-evolution-api --output table

# Deletar imagem antiga
az acr repository delete --name $ACR_NAME --image mcp-evolution-api:old-tag --yes

# Escalar o App Service Plan
az appservice plan update --name $APP_SERVICE_PLAN --resource-group $RESOURCE_GROUP --sku S1

# Ver métricas do Web App
az monitor metrics list --resource $WEBAPP_NAME --resource-group $RESOURCE_GROUP --resource-type "Microsoft.Web/sites" --metric "CpuPercentage"
```

## Referências

- [Azure Web Apps Documentation](https://docs.microsoft.com/azure/app-service/)
- [Azure Container Registry Documentation](https://docs.microsoft.com/azure/container-registry/)
- [GitHub Actions for Azure](https://github.com/Azure/actions)
- [Azure CLI Reference](https://docs.microsoft.com/cli/azure/)
