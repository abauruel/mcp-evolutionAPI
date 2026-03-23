#!/bin/bash
# Helper script to manage MCP Evolution API Docker container

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Container name
CONTAINER_NAME="mcp-evolution-api"
IMAGE_NAME="mcp-evolution-api:latest"

# Functions
function print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

function print_warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

function print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

function check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker não está instalado. Por favor, instale o Docker primeiro."
        exit 1
    fi
}

function check_env() {
    if [ ! -f .env ]; then
        print_warning "Arquivo .env não encontrado. Criando a partir do .env.example..."
        if [ -f .env.example ]; then
            cp .env.example .env
            print_info "Arquivo .env criado. Por favor, edite-o com suas configurações."
            exit 0
        else
            print_error "Arquivo .env.example não encontrado."
            exit 1
        fi
    fi
}

function build() {
    print_info "Construindo imagem Docker..."
    docker build -t $IMAGE_NAME .
    print_info "Imagem construída com sucesso!"
}

function start() {
    check_env
    
    if docker ps -a --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
        print_warning "Container já existe. Removendo..."
        docker rm -f $CONTAINER_NAME
    fi
    
    print_info "Iniciando container..."
    docker run -d \
        --name $CONTAINER_NAME \
        --env-file .env \
        --restart unless-stopped \
        $IMAGE_NAME
    
    print_info "Container iniciado com sucesso!"
    print_info "Use './docker-helper.sh logs' para ver os logs"
}

function stop() {
    print_info "Parando container..."
    docker stop $CONTAINER_NAME
    print_info "Container parado!"
}

function restart() {
    print_info "Reiniciando container..."
    docker restart $CONTAINER_NAME
    print_info "Container reiniciado!"
}

function logs() {
    print_info "Mostrando logs (Ctrl+C para sair)..."
    docker logs -f $CONTAINER_NAME
}

function status() {
    if docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
        print_info "Container está RODANDO"
        docker ps --filter "name=${CONTAINER_NAME}" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
    elif docker ps -a --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
        print_warning "Container existe mas NÃO está rodando"
        docker ps -a --filter "name=${CONTAINER_NAME}" --format "table {{.Names}}\t{{.Status}}"
    else
        print_warning "Container não existe"
    fi
}

function shell() {
    print_info "Entrando no container..."
    docker exec -it $CONTAINER_NAME sh
}

function remove() {
    print_warning "Removendo container..."
    docker rm -f $CONTAINER_NAME
    print_info "Container removido!"
}

function clean() {
    print_warning "Removendo container e imagem..."
    docker rm -f $CONTAINER_NAME 2>/dev/null || true
    docker rmi $IMAGE_NAME 2>/dev/null || true
    print_info "Limpeza concluída!"
}

function help() {
    cat << EOF
🐳 MCP Evolution API - Docker Helper Script

Uso: ./docker-helper.sh [comando]

Comandos disponíveis:
  build      - Construir imagem Docker
  start      - Iniciar container
  stop       - Parar container
  restart    - Reiniciar container
  logs       - Ver logs do container
  status     - Ver status do container
  shell      - Abrir shell no container
  remove     - Remover container
  clean      - Remover container e imagem
  help       - Mostrar esta ajuda

Exemplos:
  ./docker-helper.sh build
  ./docker-helper.sh start
  ./docker-helper.sh logs

Para mais informações, consulte: DOCKER.md
EOF
}

# Main
check_docker

case "${1:-help}" in
    build)
        build
        ;;
    start)
        start
        ;;
    stop)
        stop
        ;;
    restart)
        restart
        ;;
    logs)
        logs
        ;;
    status)
        status
        ;;
    shell)
        shell
        ;;
    remove)
        remove
        ;;
    clean)
        clean
        ;;
    help|--help|-h)
        help
        ;;
    *)
        print_error "Comando desconhecido: $1"
        help
        exit 1
        ;;
esac
