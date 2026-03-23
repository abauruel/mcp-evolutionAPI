# GitHub Secrets Configuration

Este documento lista todos os secrets necessários para configurar o GitHub Actions para deploy na Azure.

## Como Configurar Secrets no GitHub

1. Vá para o repositório no GitHub
2. Clique em **Settings** → **Secrets and variables** → **Actions**
3. Clique em **New repository secret**
4. Adicione cada um dos secrets listados abaixo

---

## Secrets Necessários

### 1. AZURE_CREDENTIALS

**Descrição**: Credenciais do Service Principal para autenticação no Azure

**Como Obter**:
```bash
# Execute o script helper
./azure-helper.sh github

# OU manualmente:
SUBSCRIPTION_ID=$(az account show --query id --output tsv)
RESOURCE_GROUP="seu-resource-group"

az ad sp create-for-rbac \
  --name "github-actions-mcp-evolution" \
  --role contributor \
  --scopes /subscriptions/$SUBSCRIPTION_ID/resourceGroups/$RESOURCE_GROUP \
  --sdk-auth
```

**Formato do Value**:
```json
{
  "clientId": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
  "clientSecret": "xxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  "subscriptionId": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
  "tenantId": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
  "activeDirectoryEndpointUrl": "https://login.microsoftonline.com",
  "resourceManagerEndpointUrl": "https://management.azure.com/",
  "activeDirectoryGraphResourceId": "https://graph.windows.net/",
  "sqlManagementEndpointUrl": "https://management.core.windows.net:8443/",
  "galleryEndpointUrl": "https://gallery.azure.com/",
  "managementEndpointUrl": "https://management.core.windows.net/"
}
```

---

### 2. ACR_NAME

**Descrição**: Nome do Azure Container Registry

**Como Obter**:
```bash
# Se usou o script helper
cat .azure-resources | grep ACR_NAME

# OU no Azure Portal
az acr list --query "[].name" --output tsv
```

**Exemplo de Value**:
```
mcpevolutionapi
```

---

### 3. AZURE_WEBAPP_NAME

**Descrição**: Nome do Azure Web App

**Como Obter**:
```bash
# Se usou o script helper
cat .azure-resources | grep WEBAPP_NAME

# OU no Azure Portal
az webapp list --query "[].name" --output tsv
```

**Exemplo de Value**:
```
mcp-evolution-api
```

---

### 4. AZURE_RESOURCE_GROUP

**Descrição**: Nome do Resource Group que contém os recursos

**Como Obter**:
```bash
# Se usou o script helper
cat .azure-resources | grep RESOURCE_GROUP

# OU no Azure Portal
az group list --query "[].name" --output tsv
```

**Exemplo de Value**:
```
rg-mcp-evolution-api
```

---

### 5. EVOLUTION_API_URL

**Descrição**: URL da sua instância Evolution API

**Exemplo de Value**:
```
http://4.228.64.198
```

ou

```
https://api.evolution.com.br
```

---

### 6. EVOLUTION_API_KEY

**Descrição**: Chave de API da Evolution API

**Como Obter**: Consulte a documentação da sua instância Evolution API

**Exemplo de Value**:
```
A7f9K2mX8Qp4Zc1WvT6yR3bHnL0sD5eF
```

---

## Verificação dos Secrets

Após configurar todos os secrets, você pode verificar se estão corretos:

1. Vá para **Actions** no GitHub
2. Selecione o workflow **"Deploy to Azure Web App"**
3. Clique em **Run workflow** → **Run workflow**
4. Aguarde a execução e verifique os logs

---

## Checklist de Configuração

Use este checklist para garantir que tudo está configurado:

- [ ] AZURE_CREDENTIALS configurado
- [ ] ACR_NAME configurado
- [ ] AZURE_WEBAPP_NAME configurado
- [ ] AZURE_RESOURCE_GROUP configurado
- [ ] EVOLUTION_API_URL configurado
- [ ] EVOLUTION_API_KEY configurado
- [ ] Service Principal tem permissão AcrPush no ACR
- [ ] Web App configurado para usar ACR
- [ ] Pipeline executou com sucesso
- [ ] Aplicação acessível em https://[WEBAPP_NAME].azurewebsites.net

---

## Troubleshooting

### Service Principal sem permissões

Se você receber erro de permissão no ACR:

```bash
# Obtenha o Client ID do Service Principal
SP_CLIENT_ID=$(az ad sp list --display-name "github-actions-mcp-evolution" --query [0].appId --output tsv)

# Obtenha o Resource ID do ACR
ACR_NAME="seu-acr-name"
ACR_RESOURCE_ID=$(az acr show --name $ACR_NAME --query id --output tsv)

# Atribua a role AcrPush
az role assignment create \
  --assignee $SP_CLIENT_ID \
  --role AcrPush \
  --scope $ACR_RESOURCE_ID
```

### Secret com formato incorreto

- AZURE_CREDENTIALS deve ser um JSON válido completo
- Não adicione espaços extras ou quebras de linha
- Use o output exato do comando `az ad sp create-for-rbac --sdk-auth`

### Verificar valores atuais

```bash
# Ver Resource Group e recursos
az group show --name "seu-resource-group"

# Ver ACR
az acr show --name "seu-acr-name"

# Ver Web App
az webapp show --name "seu-webapp-name" --resource-group "seu-resource-group"
```

---

## Segurança

⚠️ **IMPORTANTE**:

- **NUNCA** commite secrets no código
- **NUNCA** compartilhe o arquivo `.azure-credentials.json`
- Delete o arquivo `.azure-credentials.json` após configurar os secrets
- Use Azure Key Vault para produção
- Rotacione as credenciais periodicamente

---

## Recursos Adicionais

- [GitHub Actions Secrets Documentation](https://docs.github.com/en/actions/security-guides/encrypted-secrets)
- [Azure Service Principal Documentation](https://docs.microsoft.com/en-us/azure/active-directory/develop/app-objects-and-service-principals)
- [Azure CLI Authentication](https://docs.microsoft.com/en-us/cli/azure/authenticate-azure-cli)
