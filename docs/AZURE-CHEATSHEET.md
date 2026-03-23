# Azure Deployment - Cheat Sheet

Referência rápida de comandos para deploy e gerenciamento na Azure.

## 🚀 Setup Inicial

```bash
# 1. Criar todos os recursos (interativo)
./azure-helper.sh create
# ou
make azure-setup

# 2. Configurar GitHub Actions
./azure-helper.sh github
# ou
make azure-github

# 3. Deploy manual
./azure-helper.sh deploy
# ou
make azure-deploy
```

## 📦 Resource Management

### Criar Recursos

```bash
# Resource Group
az group create --name rg-mcp-evolution --location brazilsouth

# Container Registry
az acr create --resource-group rg-mcp-evolution --name mcpevolution --sku Basic

# App Service Plan
az appservice plan create --name asp-mcp --resource-group rg-mcp-evolution --is-linux --sku B1

# Web App
az webapp create --resource-group rg-mcp-evolution --plan asp-mcp --name mcp-evolution --deployment-container-image-name nginx
```

### Listar Recursos

```bash
# Todos os Resource Groups
az group list --output table

# ACRs na subscription
az acr list --output table

# Web Apps no Resource Group
az webapp list --resource-group rg-mcp-evolution --output table

# Ver status
make azure-status
```

### Deletar Recursos

```bash
# Resource Group completo (CUIDADO!)
az group delete --name rg-mcp-evolution --yes

# Apenas Web App
az webapp delete --name mcp-evolution --resource-group rg-mcp-evolution

# Usando helper
make azure-delete
```

## 🐳 Container Registry

### Login e Push

```bash
# Login no ACR
az acr login --name mcpevolution

# Tag da imagem
docker tag mcp-evolution-api:latest mcpevolution.azurecr.io/mcp-evolution-api:latest

# Push para ACR
docker push mcpevolution.azurecr.io/mcp-evolution-api:latest
```

### Listar Imagens

```bash
# Repositórios no ACR
az acr repository list --name mcpevolution --output table

# Tags de uma imagem
az acr repository show-tags --name mcpevolution --repository mcp-evolution-api --output table

# Manifests
az acr repository show-manifests --name mcpevolution --repository mcp-evolution-api
```

### Limpar Imagens

```bash
# Deletar tag específica
az acr repository delete --name mcpevolution --image mcp-evolution-api:old-tag --yes

# Deletar imagens não taggeadas
az acr repository show-manifests --name mcpevolution --repository mcp-evolution-api --query "[?tags[0]==null].digest" -o tsv | xargs -I% az acr repository delete --name mcpevolution --manifest mcp-evolution-api@% --yes
```

## 🌐 Web App Management

### Configuração

```bash
# Ver configurações atuais
az webapp config show --name mcp-evolution --resource-group rg-mcp-evolution

# Configurar variáveis de ambiente
az webapp config appsettings set \
  --name mcp-evolution \
  --resource-group rg-mcp-evolution \
  --settings \
    EVOLUTION_API_URL="https://api.example.com" \
    EVOLUTION_API_KEY="your-key" \
    WEBSITES_PORT="3000"

# Ver variáveis configuradas
az webapp config appsettings list --name mcp-evolution --resource-group rg-mcp-evolution

# Usando helper
make azure-env
```

### Container Settings

```bash
# Configurar imagem do container
az webapp config container set \
  --name mcp-evolution \
  --resource-group rg-mcp-evolution \
  --docker-custom-image-name mcpevolution.azurecr.io/mcp-evolution-api:latest

# Ver configuração do container
az webapp config container show --name mcp-evolution --resource-group rg-mcp-evolution

# Habilitar continuous deployment do ACR
az webapp deployment container config --name mcp-evolution --resource-group rg-mcp-evolution --enable-cd true
```

### Controle do Web App

```bash
# Start
az webapp start --name mcp-evolution --resource-group rg-mcp-evolution

# Stop
az webapp stop --name mcp-evolution --resource-group rg-mcp-evolution

# Restart
az webapp restart --name mcp-evolution --resource-group rg-mcp-evolution

# Ver status
az webapp show --name mcp-evolution --resource-group rg-mcp-evolution --query state
```

## 📊 Logs e Monitoring

### Logs em Tempo Real

```bash
# Tail dos logs
az webapp log tail --name mcp-evolution --resource-group rg-mcp-evolution

# Últimas 100 linhas
az webapp log download --name mcp-evolution --resource-group rg-mcp-evolution --log-file logs.zip

# Usando helper
make azure-logs
```

### Habilitar Logging

```bash
# Habilitar logging do container
az webapp log config \
  --name mcp-evolution \
  --resource-group rg-mcp-evolution \
  --docker-container-logging filesystem

# Habilitar Application Logging
az webapp log config \
  --name mcp-evolution \
  --resource-group rg-mcp-evolution \
  --application-logging filesystem
```

### Métricas

```bash
# CPU usage
az monitor metrics list \
  --resource /subscriptions/<sub-id>/resourceGroups/rg-mcp-evolution/providers/Microsoft.Web/sites/mcp-evolution \
  --metric "CpuPercentage" \
  --interval PT1H

# Memory usage
az monitor metrics list \
  --resource /subscriptions/<sub-id>/resourceGroups/rg-mcp-evolution/providers/Microsoft.Web/sites/mcp-evolution \
  --metric "MemoryPercentage" \
  --interval PT1H

# Response time
az monitor metrics list \
  --resource /subscriptions/<sub-id>/resourceGroups/rg-mcp-evolution/providers/Microsoft.Web/sites/mcp-evolution \
  --metric "HttpResponseTime" \
  --interval PT1H
```

## 🔐 Security & Access

### Service Principal

```bash
# Criar Service Principal
SUBSCRIPTION_ID=$(az account show --query id --output tsv)
az ad sp create-for-rbac \
  --name "github-actions-mcp" \
  --role contributor \
  --scopes /subscriptions/$SUBSCRIPTION_ID/resourceGroups/rg-mcp-evolution \
  --sdk-auth

# Listar Service Principals
az ad sp list --display-name "github-actions-mcp"

# Deletar Service Principal
az ad sp delete --id <app-id>
```

### Permissões ACR

```bash
# Atribuir AcrPush
az role assignment create \
  --assignee <service-principal-id> \
  --role AcrPush \
  --scope /subscriptions/<sub-id>/resourceGroups/rg-mcp/providers/Microsoft.ContainerRegistry/registries/mcpevolution

# Atribuir AcrPull
az role assignment create \
  --assignee <service-principal-id> \
  --role AcrPull \
  --scope /subscriptions/<sub-id>/resourceGroups/rg-mcp/providers/Microsoft.ContainerRegistry/registries/mcpevolution

# Listar permissões
az role assignment list --assignee <service-principal-id> --output table
```

### Managed Identity

```bash
# Habilitar System Managed Identity no Web App
az webapp identity assign --name mcp-evolution --resource-group rg-mcp-evolution

# Obter Principal ID
PRINCIPAL_ID=$(az webapp identity show --name mcp-evolution --resource-group rg-mcp-evolution --query principalId --output tsv)

# Atribuir permissão AcrPull à Managed Identity
az role assignment create \
  --assignee $PRINCIPAL_ID \
  --role AcrPull \
  --scope /subscriptions/<sub-id>/resourceGroups/rg-mcp/providers/Microsoft.ContainerRegistry/registries/mcpevolution
```

## 📈 Scaling

### Manual Scaling

```bash
# Escalar App Service Plan
az appservice plan update \
  --name asp-mcp \
  --resource-group rg-mcp-evolution \
  --sku S1

# Ver SKUs disponíveis
az appservice list-locations --sku B1 --linux-workers-enabled

# Escalar instâncias
az appservice plan update \
  --name asp-mcp \
  --resource-group rg-mcp-evolution \
  --number-of-workers 3
```

### Auto Scaling

```bash
# Criar regra de autoscale baseada em CPU
az monitor autoscale create \
  --resource-group rg-mcp-evolution \
  --name autoscale-cpu \
  --resource /subscriptions/<sub-id>/resourceGroups/rg-mcp-evolution/providers/Microsoft.Web/serverFarms/asp-mcp \
  --min-count 1 \
  --max-count 5 \
  --count 1

# Adicionar regra scale-out (CPU > 70%)
az monitor autoscale rule create \
  --resource-group rg-mcp-evolution \
  --autoscale-name autoscale-cpu \
  --condition "Percentage CPU > 70 avg 5m" \
  --scale out 1

# Adicionar regra scale-in (CPU < 30%)
az monitor autoscale rule create \
  --resource-group rg-mcp-evolution \
  --autoscale-name autoscale-cpu \
  --condition "Percentage CPU < 30 avg 5m" \
  --scale in 1
```

## 🌍 Custom Domain & SSL

### Custom Domain

```bash
# Adicionar custom domain
az webapp config hostname add \
  --webapp-name mcp-evolution \
  --resource-group rg-mcp-evolution \
  --hostname api.yourdomain.com

# Listar domains
az webapp config hostname list --webapp-name mcp-evolution --resource-group rg-mcp-evolution
```

### SSL Certificate

```bash
# Criar managed certificate (gratuito)
az webapp config ssl create \
  --resource-group rg-mcp-evolution \
  --name mcp-evolution \
  --hostname api.yourdomain.com

# Bind SSL certificate
az webapp config ssl bind \
  --resource-group rg-mcp-evolution \
  --name mcp-evolution \
  --certificate-thumbprint <thumbprint> \
  --ssl-type SNI
```

## 💰 Cost Management

### Ver custos

```bash
# Custos do Resource Group
az consumption usage list \
  --start-date 2026-03-01 \
  --end-date 2026-03-31 \
  --query "[?contains(instanceName,'rg-mcp-evolution')]" \
  --output table

# Budget alert
az consumption budget create \
  --amount 100 \
  --budget-name monthly-budget \
  --category cost \
  --time-grain monthly \
  --time-period start='2026-03-01' end='2026-12-31'
```

## 🔍 Troubleshooting

### Debug Web App

```bash
# SSH into container (se habilitado)
az webapp create-remote-connection --name mcp-evolution --resource-group rg-mcp-evolution

# Ver eventos
az webapp log deployment list --name mcp-evolution --resource-group rg-mcp-evolution

# Ver container logs
az webapp log download --name mcp-evolution --resource-group rg-mcp-evolution
```

### Verificar Health

```bash
# Health check
curl -I https://mcp-evolution.azurewebsites.net

# Ver site availability
az webapp show \
  --name mcp-evolution \
  --resource-group rg-mcp-evolution \
  --query "{Name:name,State:state,URL:defaultHostName,Enabled:enabled}"
```

## 📚 Informações Úteis

### Ver subscription e account

```bash
# Account atual
az account show

# Listar subscriptions
az account list --output table

# Trocar subscription
az account set --subscription <subscription-id>
```

### Locations disponíveis

```bash
# Listar regiões
az account list-locations --output table

# Regiões recomendadas no Brasil
# brazilsouth - São Paulo
# brazilsoutheast - Rio de Janeiro
```

### Help

```bash
# Help de um comando
az webapp --help
az acr --help

# Ver version
az --version

# Atualizar Azure CLI
az upgrade
```

---

## 🎯 Quick Deploy (Tudo de uma vez)

```bash
# 1. Setup completo
./azure-helper.sh create

# 2. Deploy primeira versão
./azure-helper.sh deploy

# 3. Configurar GitHub Actions
./azure-helper.sh github

# 4. Commit e push - deploy automático!
git push origin main
```

---

**Dica**: Salve este cheat sheet para referência rápida! 📌
