# Makefile para MCP Evolution API
# Facilita comandos comuns do projeto

.PHONY: help install build dev start test lint clean docker-build docker-start docker-stop docker-logs docker-clean

# Variáveis
DOCKER_IMAGE_NAME = mcp-evolution-api
DOCKER_CONTAINER_NAME = mcp-evolution-api

# Comandos padrão
help: ## Mostra esta ajuda
	@echo "MCP Evolution API - Comandos Disponíveis:"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2}'

install: ## Instala dependências
	npm install

build: ## Compila o projeto
	npm run build

dev: ## Executa em modo desenvolvimento
	npm run dev

start: build ## Compila e executa em produção
	npm start

test: ## Executa testes
	npm test

lint: ## Verifica código com ESLint
	npm run lint

clean: ## Remove arquivos compilados e node_modules
	rm -rf dist node_modules

# Comandos Docker
docker-build: ## Constrói imagem Docker
	docker build -t $(DOCKER_IMAGE_NAME):latest .

docker-start: ## Inicia container Docker
	docker run -d \
		--name $(DOCKER_CONTAINER_NAME) \
		--env-file .env \
		--restart unless-stopped \
		$(DOCKER_IMAGE_NAME):latest

docker-stop: ## Para container Docker
	docker stop $(DOCKER_CONTAINER_NAME)

docker-restart: ## Reinicia container Docker
	docker restart $(DOCKER_CONTAINER_NAME)

docker-logs: ## Mostra logs do container
	docker logs -f $(DOCKER_CONTAINER_NAME)

docker-shell: ## Abre shell no container
	docker exec -it $(DOCKER_CONTAINER_NAME) sh

docker-remove: ## Remove container Docker
	docker rm -f $(DOCKER_CONTAINER_NAME)

docker-clean: ## Remove container e imagem Docker
	docker rm -f $(DOCKER_CONTAINER_NAME) || true
	docker rmi $(DOCKER_IMAGE_NAME):latest || true

# Comandos Docker Compose
compose-up: ## Inicia serviços com docker-compose
	docker-compose up -d

compose-down: ## Para serviços do docker-compose
	docker-compose down

compose-logs: ## Mostra logs do docker-compose
	docker-compose logs -f

compose-build: ## Rebuild com docker-compose
	docker-compose up -d --build

compose-restart: ## Reinicia serviços do docker-compose
	docker-compose restart

# Comandos utilitários
env: ## Cria arquivo .env a partir do exemplo
	cp .env.example .env
	@echo "Arquivo .env criado! Edite com suas configurações."

check: ## Verifica erros de compilação
	npx tsc --noEmit

watch: ## Compila em modo watch
	npm run watch

format: ## Formata código (se prettier estiver configurado)
	npx prettier --write "src/**/*.ts"

update: ## Atualiza dependências
	npm update

# All-in-one commands
setup: install env ## Setup completo do projeto
	@echo "Projeto configurado! Edite o arquivo .env com suas credenciais."

restart-dev: ## Para e reinicia em modo desenvolvimento
	pkill -f "tsx src/index.ts" || true
	npm run dev

docker-restart-build: docker-stop docker-remove docker-build docker-start ## Rebuild completo Docker
	@echo "Container reconstruído e iniciado!"

# Informações
info: ## Mostra informações do projeto
	@echo "📦 Projeto: MCP Evolution API"
	@echo "📂 Diretório: $$(pwd)"
	@echo "🐳 Imagem Docker: $(DOCKER_IMAGE_NAME):latest"
	@echo "📦 Container: $(DOCKER_CONTAINER_NAME)"
	@echo ""
	@echo "Node version: $$(node --version)"
	@echo "npm version: $$(npm --version)"
	@if command -v docker > /dev/null; then echo "Docker version: $$(docker --version)"; fi

# Comandos Azure
azure-setup: ## Configura recursos Azure (interativo)
	./azure-helper.sh create

azure-github: ## Configura GitHub Actions para Azure
	./azure-helper.sh github

azure-env: ## Configura variáveis de ambiente no Web App
	./azure-helper.sh env

azure-deploy: ## Faz deploy manual para Azure
	./azure-helper.sh deploy

azure-logs: ## Mostra logs do Azure Web App
	./azure-helper.sh logs

azure-status: ## Mostra status dos recursos Azure
	./azure-helper.sh status

azure-delete: ## Deleta todos os recursos Azure
	./azure-helper.sh delete

azure-menu: ## Menu interativo Azure
	./azure-helper.sh menu
