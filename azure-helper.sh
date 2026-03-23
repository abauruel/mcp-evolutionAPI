#!/bin/bash

# Azure Deployment Helper Script
# Facilita o setup e deploy do MCP Evolution API na Azure

set -e

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Função para imprimir mensagens coloridas
print_info() {
    echo -e "${BLUE}ℹ${NC} $1"
}

print_success() {
    echo -e "${GREEN}✓${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

# Função para verificar se Azure CLI está instalado
check_azure_cli() {
    if ! command -v az &> /dev/null; then
        print_error "Azure CLI não está instalado!"
        echo "Instale em: https://docs.microsoft.com/cli/azure/install-azure-cli"
        exit 1
    fi
    print_success "Azure CLI encontrado"
}

# Função para fazer login no Azure
azure_login() {
    print_info "Verificando login no Azure..."
    if ! az account show &> /dev/null; then
        print_warning "Não está logado no Azure"
        print_info "Executando login..."
        az login
    fi
    print_success "Login no Azure OK"
}

# Função para criar recursos Azure
create_azure_resources() {
    print_info "Criando recursos Azure..."
    
    # Perguntar informações
    read -p "Digite o nome do Resource Group (default: rg-mcp-evolution-api): " RESOURCE_GROUP
    RESOURCE_GROUP=${RESOURCE_GROUP:-rg-mcp-evolution-api}
    
    read -p "Digite o nome do ACR (deve ser único, ex: mcpevolutionapi123): " ACR_NAME
    if [ -z "$ACR_NAME" ]; then
        print_error "Nome do ACR é obrigatório!"
        exit 1
    fi
    
    read -p "Digite o nome do Web App (deve ser único, ex: mcp-evolution-api-123): " WEBAPP_NAME
    if [ -z "$WEBAPP_NAME" ]; then
        print_error "Nome do Web App é obrigatório!"
        exit 1
    fi
    
    read -p "Digite a região Azure (default: brazilsouth): " LOCATION
    LOCATION=${LOCATION:-brazilsouth}
    
    APP_SERVICE_PLAN="asp-${WEBAPP_NAME}"
    
    # Criar Resource Group
    print_info "Criando Resource Group: $RESOURCE_GROUP..."
    if az group create --name $RESOURCE_GROUP --location $LOCATION &> /dev/null; then
        print_success "Resource Group criado"
    else
        print_warning "Resource Group já existe ou erro ao criar"
    fi
    
    # Criar Azure Container Registry
    print_info "Criando Azure Container Registry: $ACR_NAME..."
    if az acr create \
        --resource-group $RESOURCE_GROUP \
        --name $ACR_NAME \
        --sku Basic \
        --admin-enabled true &> /dev/null; then
        print_success "ACR criado"
    else
        print_warning "ACR já existe ou erro ao criar"
    fi
    
    # Criar App Service Plan
    print_info "Criando App Service Plan: $APP_SERVICE_PLAN..."
    if az appservice plan create \
        --name $APP_SERVICE_PLAN \
        --resource-group $RESOURCE_GROUP \
        --is-linux \
        --sku B1 &> /dev/null; then
        print_success "App Service Plan criado"
    else
        print_warning "App Service Plan já existe ou erro ao criar"
    fi
    
    # Criar Web App
    print_info "Criando Web App: $WEBAPP_NAME..."
    if az webapp create \
        --resource-group $RESOURCE_GROUP \
        --plan $APP_SERVICE_PLAN \
        --name $WEBAPP_NAME \
        --deployment-container-image-name nginx:latest &> /dev/null; then
        print_success "Web App criado"
    else
        print_warning "Web App já existe ou erro ao criar"
    fi
    
    # Configurar ACR Integration
    print_info "Configurando integração com ACR..."
    ACR_USERNAME=$(az acr credential show --name $ACR_NAME --query username --output tsv)
    ACR_PASSWORD=$(az acr credential show --name $ACR_NAME --query passwords[0].value --output tsv)
    ACR_LOGIN_SERVER=$(az acr show --name $ACR_NAME --query loginServer --output tsv)
    
    az webapp config container set \
        --name $WEBAPP_NAME \
        --resource-group $RESOURCE_GROUP \
        --docker-custom-image-name $ACR_LOGIN_SERVER/mcp-evolution-api:latest \
        --docker-registry-server-url https://$ACR_LOGIN_SERVER \
        --docker-registry-server-user $ACR_USERNAME \
        --docker-registry-server-password $ACR_PASSWORD &> /dev/null
    
    print_success "Integração ACR configurada"
    
    # Configurar porta
    print_info "Configurando porta do container..."
    az webapp config appsettings set \
        --name $WEBAPP_NAME \
        --resource-group $RESOURCE_GROUP \
        --settings WEBSITES_PORT="3000" &> /dev/null
    
    print_success "Porta configurada"
    
    print_success "Recursos Azure criados com sucesso!"
    echo ""
    print_info "Resumo dos recursos criados:"
    echo "  Resource Group: $RESOURCE_GROUP"
    echo "  ACR Name: $ACR_NAME"
    echo "  ACR Login Server: $ACR_LOGIN_SERVER"
    echo "  Web App: $WEBAPP_NAME"
    echo "  URL: https://$WEBAPP_NAME.azurewebsites.net"
    echo ""
    
    # Salvar informações em arquivo
    cat > .azure-resources <<EOF
RESOURCE_GROUP=$RESOURCE_GROUP
ACR_NAME=$ACR_NAME
ACR_LOGIN_SERVER=$ACR_LOGIN_SERVER
WEBAPP_NAME=$WEBAPP_NAME
APP_SERVICE_PLAN=$APP_SERVICE_PLAN
LOCATION=$LOCATION
EOF
    
    print_success "Informações salvas em .azure-resources"
}

# Função para criar Service Principal para GitHub Actions
create_service_principal() {
    print_info "Criando Service Principal para GitHub Actions..."
    
    if [ ! -f .azure-resources ]; then
        print_error "Arquivo .azure-resources não encontrado!"
        print_warning "Execute primeiro: $0 create"
        exit 1
    fi
    
    source .azure-resources
    
    SUBSCRIPTION_ID=$(az account show --query id --output tsv)
    SP_NAME="github-actions-mcp-evolution-$RANDOM"
    
    print_info "Criando Service Principal: $SP_NAME..."
    
    CREDENTIALS=$(az ad sp create-for-rbac \
        --name $SP_NAME \
        --role contributor \
        --scopes /subscriptions/$SUBSCRIPTION_ID/resourceGroups/$RESOURCE_GROUP \
        --sdk-auth)
    
    print_success "Service Principal criado"
    
    # Obter Client ID
    SP_CLIENT_ID=$(echo $CREDENTIALS | jq -r .clientId)
    
    # Atribuir permissão AcrPush
    print_info "Atribuindo permissões ao ACR..."
    ACR_RESOURCE_ID=$(az acr show --name $ACR_NAME --query id --output tsv)
    
    az role assignment create \
        --assignee $SP_CLIENT_ID \
        --role AcrPush \
        --scope $ACR_RESOURCE_ID &> /dev/null
    
    print_success "Permissões configuradas"
    
    # Salvar credenciais
    echo "$CREDENTIALS" > .azure-credentials.json
    chmod 600 .azure-credentials.json
    
    echo ""
    print_success "Configuração do GitHub Actions concluída!"
    echo ""
    print_info "Configure os seguintes secrets no GitHub:"
    echo ""
    echo "1. AZURE_CREDENTIALS:"
    cat .azure-credentials.json
    echo ""
    echo "2. ACR_NAME: $ACR_NAME"
    echo "3. AZURE_WEBAPP_NAME: $WEBAPP_NAME"
    echo "4. AZURE_RESOURCE_GROUP: $RESOURCE_GROUP"
    echo "5. EVOLUTION_API_URL: (sua URL da Evolution API)"
    echo "6. EVOLUTION_API_KEY: (sua chave da Evolution API)"
    echo ""
    print_warning "ATENÇÃO: O arquivo .azure-credentials.json contém informações sensíveis!"
    print_warning "Após configurar os secrets no GitHub, delete este arquivo."
}

# Função para configurar variáveis de ambiente no Web App
configure_env_vars() {
    print_info "Configurando variáveis de ambiente..."
    
    if [ ! -f .azure-resources ]; then
        print_error "Arquivo .azure-resources não encontrado!"
        print_warning "Execute primeiro: $0 create"
        exit 1
    fi
    
    source .azure-resources
    
    read -p "Digite a URL da Evolution API: " EVOLUTION_API_URL
    read -p "Digite a chave da Evolution API: " EVOLUTION_API_KEY
    
    print_info "Configurando variáveis no Web App..."
    az webapp config appsettings set \
        --name $WEBAPP_NAME \
        --resource-group $RESOURCE_GROUP \
        --settings \
            EVOLUTION_API_URL="$EVOLUTION_API_URL" \
            EVOLUTION_API_KEY="$EVOLUTION_API_KEY" \
            WEBSITES_PORT="3000" &> /dev/null
    
    print_success "Variáveis configuradas"
}

# Função para fazer deploy manual
deploy_manual() {
    print_info "Executando deploy manual..."
    
    if [ ! -f .azure-resources ]; then
        print_error "Arquivo .azure-resources não encontrado!"
        print_warning "Execute primeiro: $0 create"
        exit 1
    fi
    
    source .azure-resources
    
    # Build da imagem
    print_info "Construindo imagem Docker..."
    docker build -t mcp-evolution-api:latest .
    
    # Login no ACR
    print_info "Fazendo login no ACR..."
    az acr login --name $ACR_NAME
    
    # Tag da imagem
    print_info "Criando tag da imagem..."
    docker tag mcp-evolution-api:latest $ACR_LOGIN_SERVER/mcp-evolution-api:latest
    
    # Push para ACR
    print_info "Enviando imagem para ACR..."
    docker push $ACR_LOGIN_SERVER/mcp-evolution-api:latest
    
    # Restart do Web App
    print_info "Reiniciando Web App..."
    az webapp restart --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP
    
    print_success "Deploy concluído!"
    echo ""
    print_info "Acesse sua aplicação em: https://$WEBAPP_NAME.azurewebsites.net"
}

# Função para ver logs
view_logs() {
    if [ ! -f .azure-resources ]; then
        print_error "Arquivo .azure-resources não encontrado!"
        print_warning "Execute primeiro: $0 create"
        exit 1
    fi
    
    source .azure-resources
    
    print_info "Exibindo logs do Web App..."
    az webapp log tail --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP
}

# Função para deletar recursos
delete_resources() {
    if [ ! -f .azure-resources ]; then
        print_error "Arquivo .azure-resources não encontrado!"
        exit 1
    fi
    
    source .azure-resources
    
    print_warning "Isso vai deletar todos os recursos Azure!"
    read -p "Tem certeza? (yes/no): " CONFIRM
    
    if [ "$CONFIRM" = "yes" ]; then
        print_info "Deletando Resource Group: $RESOURCE_GROUP..."
        az group delete --name $RESOURCE_GROUP --yes --no-wait
        print_success "Deleção iniciada (pode levar alguns minutos)"
        
        rm -f .azure-resources .azure-credentials.json
    else
        print_info "Operação cancelada"
    fi
}

# Menu principal
show_menu() {
    echo ""
    echo "================================"
    echo " Azure Deployment Helper"
    echo "================================"
    echo ""
    echo "1) create       - Criar todos os recursos Azure"
    echo "2) github       - Configurar GitHub Actions (Service Principal)"
    echo "3) env          - Configurar variáveis de ambiente"
    echo "4) deploy       - Deploy manual para Azure"
    echo "5) logs         - Ver logs do Web App"
    echo "6) delete       - Deletar todos os recursos"
    echo "7) status       - Ver status dos recursos"
    echo "8) help         - Mostrar ajuda"
    echo "9) exit         - Sair"
    echo ""
}

# Função para mostrar status
show_status() {
    if [ ! -f .azure-resources ]; then
        print_error "Nenhum recurso configurado ainda!"
        print_info "Execute: $0 create"
        exit 1
    fi
    
    source .azure-resources
    
    print_info "Status dos recursos:"
    echo ""
    echo "Resource Group: $RESOURCE_GROUP"
    az group show --name $RESOURCE_GROUP --query "{Name:name,Location:location,State:properties.provisioningState}" -o table 2>/dev/null || print_error "Resource Group não encontrado"
    
    echo ""
    echo "Web App: $WEBAPP_NAME"
    az webapp show --name $WEBAPP_NAME --resource-group $RESOURCE_GROUP --query "{Name:name,State:state,URL:defaultHostName}" -o table 2>/dev/null || print_error "Web App não encontrado"
    
    echo ""
    echo "Container Registry: $ACR_NAME"
    az acr show --name $ACR_NAME --query "{Name:name,LoginServer:loginServer,Sku:sku.name}" -o table 2>/dev/null || print_error "ACR não encontrado"
}

# Processar comando
case "${1:-menu}" in
    create)
        check_azure_cli
        azure_login
        create_azure_resources
        ;;
    github)
        check_azure_cli
        azure_login
        create_service_principal
        ;;
    env)
        check_azure_cli
        azure_login
        configure_env_vars
        ;;
    deploy)
        check_azure_cli
        azure_login
        deploy_manual
        ;;
    logs)
        check_azure_cli
        azure_login
        view_logs
        ;;
    delete)
        check_azure_cli
        azure_login
        delete_resources
        ;;
    status)
        check_azure_cli
        azure_login
        show_status
        ;;
    help)
        show_menu
        ;;
    menu)
        check_azure_cli
        while true; do
            show_menu
            read -p "Escolha uma opção: " choice
            case $choice in
                1) azure_login && create_azure_resources ;;
                2) azure_login && create_service_principal ;;
                3) azure_login && configure_env_vars ;;
                4) azure_login && deploy_manual ;;
                5) azure_login && view_logs ;;
                6) azure_login && delete_resources ;;
                7) azure_login && show_status ;;
                8) show_menu ;;
                9) print_info "Saindo..."; exit 0 ;;
                *) print_error "Opção inválida!" ;;
            esac
            
            echo ""
            read -p "Pressione Enter para continuar..."
        done
        ;;
    *)
        print_error "Comando inválido: $1"
        echo ""
        echo "Uso: $0 {create|github|env|deploy|logs|delete|status|help|menu}"
        echo ""
        exit 1
        ;;
esac
