# 🐳 Arquivos Docker - Guia Rápido

## 📁 Arquivos Criados

### 1. Dockerfile
**Uso:** Produção
- Multi-stage build otimizado
- Imagem Alpine (~150MB)
- Usuário não-root (segurança)
- Health checks configurados

**Build:**
```bash
docker build -t mcp-evolution-api .
```

### 2. Dockerfile.dev
**Uso:** Desenvolvimento com hot reload
- Inclui dependências de desenvolvimento
- Suporte a tsx para hot reload
- Porta 9229 para debug

**Build:**
```bash
docker build -f Dockerfile.dev -t mcp-evolution-api:dev .
```

### 3. docker-compose.yml
**Uso:** Produção com compose
- Configuração completa de produção
- Limites de recursos
- Logs configurados
- Restart automático

**Comandos:**
```bash
docker-compose up -d          # Iniciar
docker-compose down           # Parar
docker-compose logs -f        # Logs
```

### 4. docker-compose.dev.yml
**Uso:** Desenvolvimento com compose
- Volume para hot reload
- Node_modules em volume separado
- Ambiente de desenvolvimento

**Comandos:**
```bash
docker-compose -f docker-compose.dev.yml up    # Iniciar dev
docker-compose -f docker-compose.dev.yml down  # Parar
```

### 5. .dockerignore
**Uso:** Otimizar build
- Exclui node_modules, dist, etc
- Reduz contexto do build
- Melhora performance

### 6. docker-helper.sh
**Uso:** Script auxiliar
- Simplifica comandos Docker
- Build, start, stop, logs, etc
- Interface amigável

**Comandos:**
```bash
./docker-helper.sh build      # Construir
./docker-helper.sh start      # Iniciar
./docker-helper.sh logs       # Ver logs
./docker-helper.sh clean      # Limpar tudo
```

### 7. Makefile
**Uso:** Automatização
- Comandos npm
- Comandos Docker
- Comandos Docker Compose
- Atalhos úteis

**Comandos Comuns:**
```bash
make help              # Ver todos os comandos
make setup             # Setup completo
make docker-build      # Build Docker
make compose-up        # Iniciar compose
make docker-logs       # Ver logs
```

## 🚀 Fluxos de Trabalho

### Desenvolvimento Local (sem Docker)
```bash
npm install
npm run dev
```

### Desenvolvimento com Docker
```bash
# Opção 1: docker-compose dev
docker-compose -f docker-compose.dev.yml up

# Opção 2: Makefile
make dev
```

### Produção Local com Docker
```bash
# Opção 1: docker-compose
docker-compose up -d

# Opção 2: helper script
./docker-helper.sh build
./docker-helper.sh start

# Opção 3: Makefile
make docker-build
make docker-start
```

### Build e Push para Registry
```bash
# Docker Hub
docker build -t seu-usuario/mcp-evolution-api:latest .
docker push seu-usuario/mcp-evolution-api:latest

# GitHub Container Registry
docker build -t ghcr.io/seu-usuario/mcp-evolution-api:latest .
docker push ghcr.io/seu-usuario/mcp-evolution-api:latest
```

## 📊 Comparação de Métodos

| Método | Uso | Vantagens | Desvantagens |
|--------|-----|-----------|--------------|
| **npm run** | Dev rápido | Simples, rápido | Depende do ambiente local |
| **docker-compose** | Dev/Prod | Isolado, reproduzível | Overhead do Docker |
| **docker run** | Prod | Controle total | Comandos longos |
| **helper script** | Dev/Prod | Fácil de usar | Bash script |
| **Makefile** | Dev/Prod | Padronizado | Requer make |

## 🔧 Customizações

### Adicionar Variáveis de Ambiente

**docker-compose.yml:**
```yaml
environment:
  - NOVA_VAR=valor
```

**Dockerfile:**
```dockerfile
ENV NOVA_VAR=valor
```

### Alterar Porta

**docker-compose.yml:**
```yaml
ports:
  - "3000:3000"
```

### Adicionar Volumes

**docker-compose.yml:**
```yaml
volumes:
  - ./logs:/app/logs
  - ./data:/app/data
```

### Configurar Network

**docker-compose.yml:**
```yaml
networks:
  custom-network:
    driver: bridge
```

## 🐛 Troubleshooting

### Build falha com erro de dependências
```bash
# Limpar cache do Docker
docker builder prune -a

# Rebuild do zero
docker-compose build --no-cache
```

### Container reinicia constantemente
```bash
# Ver logs
docker-compose logs

# Verificar variáveis
docker-compose config
```

### Performance ruim
```bash
# Ajustar limites no docker-compose.yml
deploy:
  resources:
    limits:
      cpus: '2'
      memory: 1G
```

### Hot reload não funciona
```bash
# Usar docker-compose.dev.yml
docker-compose -f docker-compose.dev.yml up
```

## 📚 Recursos

- **[DOCKER.md](./DOCKER.md)** - Guia completo Docker
- **[README.md](../README.md)** - Documentação principal
- **[QUICKSTART.md](./QUICKSTART.md)** - Início rápido

## 🎯 Comandos Mais Usados

```bash
# Setup inicial
make setup                    # ou npm install && cp .env.example .env

# Desenvolvimento
make dev                      # ou npm run dev
docker-compose -f docker-compose.dev.yml up

# Produção Local
make docker-build             # Construir imagem
make docker-start             # Iniciar container
make docker-logs              # Ver logs

# Docker Compose
make compose-up               # Iniciar
make compose-logs             # Ver logs
make compose-down             # Parar

# Limpeza
make clean                    # Limpar npm
make docker-clean             # Limpar Docker
```

## ✅ Checklist de Deploy

- [ ] Arquivo .env configurado com credenciais corretas
- [ ] Imagem Docker construída com sucesso
- [ ] Container inicia sem erros
- [ ] Logs mostram "Evolution API MCP Server rodando..."
- [ ] Health check passa
- [ ] Variáveis de ambiente carregadas corretamente
- [ ] Comunicação com Evolution API funciona
- [ ] Recursos (CPU/RAM) adequados

---

**Escolha o método que melhor se adapta ao seu workflow! 🚀**
