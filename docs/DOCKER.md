# 🐳 Guia Docker

Este guia mostra como executar o MCP Evolution API Server usando Docker e Docker Compose.

## 📋 Pré-requisitos

- Docker >= 20.10
- Docker Compose >= 2.0 (opcional, para usar docker-compose)

### Instalar Docker

**Ubuntu/Debian:**
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
```

**macOS:**
```bash
brew install --cask docker
```

**Windows:**
Baixe e instale o [Docker Desktop](https://www.docker.com/products/docker-desktop)

## 🚀 Método 1: Docker Build e Run

### 1. Construir a Imagem

```bash
docker build -t mcp-evolution-api:latest .
```

Isso criará uma imagem otimizada usando multi-stage build.

### 2. Executar o Container

**Com variáveis de ambiente inline:**
```bash
docker run -d \
  --name mcp-evolution-api \
  -e EVOLUTION_API_URL=https://sua-api.com \
  -e EVOLUTION_API_KEY=sua-chave \
  -e DEFAULT_INSTANCE_NAME=default \
  --restart unless-stopped \
  mcp-evolution-api:latest
```

**Com arquivo .env:**
```bash
docker run -d \
  --name mcp-evolution-api \
  --env-file .env \
  --restart unless-stopped \
  mcp-evolution-api:latest
```

### 3. Verificar Logs

```bash
docker logs mcp-evolution-api
```

Você deve ver:
```
Evolution API MCP Server rodando...
```

### 4. Parar o Container

```bash
docker stop mcp-evolution-api
```

### 5. Remover o Container

```bash
docker rm mcp-evolution-api
```

## 🔧 Método 2: Docker Compose (Recomendado)

### 1. Configurar Variáveis de Ambiente

Certifique-se de que o arquivo `.env` existe:
```bash
cp .env.example .env
```

Edite o `.env`:
```env
EVOLUTION_API_URL=https://sua-evolution-api.com
EVOLUTION_API_KEY=sua-chave-de-api
DEFAULT_INSTANCE_NAME=minha-instancia
HTTP_TIMEOUT=30000
```

### 2. Iniciar o Serviço

```bash
docker-compose up -d
```

Isso irá:
- Construir a imagem se não existir
- Criar e iniciar o container em background (-d)
- Configurar restart automático
- Aplicar limites de recursos

### 3. Verificar Status

```bash
docker-compose ps
```

### 4. Ver Logs

```bash
# Logs em tempo real
docker-compose logs -f

# Últimas 100 linhas
docker-compose logs --tail=100
```

### 5. Parar o Serviço

```bash
docker-compose down
```

### 6. Rebuild e Restart

```bash
# Rebuild após mudanças no código
docker-compose up -d --build

# Restart sem rebuild
docker-compose restart
```

## 🔍 Comandos Úteis

### Verificar Saúde do Container

```bash
docker inspect mcp-evolution-api | grep -A 10 Health
```

### Entrar no Container (Debug)

```bash
docker exec -it mcp-evolution-api sh
```

### Ver Uso de Recursos

```bash
docker stats mcp-evolution-api
```

### Limpar Tudo (Cuidado!)

```bash
# Remove container, imagem e volumes
docker-compose down -v --rmi all

# Remove apenas o container
docker-compose down
```

## 🏗️ Detalhes da Imagem

### Multi-Stage Build

O Dockerfile usa multi-stage build para otimização:

**Stage 1: Builder**
- Instala todas as dependências (incluindo dev)
- Compila TypeScript para JavaScript
- Remove dependências de desenvolvimento

**Stage 2: Production**
- Copia apenas o necessário (dist/ e node_modules)
- Usa usuário não-root para segurança
- Imagem final mais leve (~150MB)

### Características de Segurança

✅ **Usuário não-root**: Executa como `nodejs` (uid 1001)  
✅ **Alpine Linux**: Base mínima, menos superfície de ataque  
✅ **Sem cache desnecessário**: Otimizado para tamanho  
✅ **Health checks**: Monitora saúde do container  

## 🎯 Integração com Claude Desktop

### Opção 1: Docker Run via Shell Script

Crie um script `start-mcp.sh`:

```bash
#!/bin/bash
docker run --rm -i \
  --name mcp-evolution-api-run \
  -e EVOLUTION_API_URL=https://sua-api.com \
  -e EVOLUTION_API_KEY=sua-chave \
  mcp-evolution-api:latest
```

Configure no `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "evolution-api": {
      "command": "/caminho/completo/para/start-mcp.sh"
    }
  }
}
```

### Opção 2: Docker Compose com Stdio

No `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "evolution-api": {
      "command": "docker",
      "args": [
        "run",
        "--rm",
        "-i",
        "--env-file",
        "/caminho/completo/para/.env",
        "mcp-evolution-api:latest"
      ]
    }
  }
}
```

## 📊 Configurações Avançadas

### Limites de Recursos

No `docker-compose.yml`, ajuste conforme necessário:

```yaml
deploy:
  resources:
    limits:
      cpus: '2'        # 2 CPUs
      memory: 1G       # 1GB RAM
    reservations:
      cpus: '0.5'      # Mínimo 0.5 CPU
      memory: 256M     # Mínimo 256MB
```

### Volumes Persistentes

Para persistir logs:

```yaml
volumes:
  - ./logs:/app/logs
  - ./data:/app/data
```

### Variáveis de Ambiente Adicionais

```yaml
environment:
  - NODE_OPTIONS=--max-old-space-size=512
  - TZ=America/Sao_Paulo
  - LOG_LEVEL=info
```

### Network Customizado

```yaml
networks:
  mcp-network:
    driver: bridge
    ipam:
      config:
        - subnet: 172.20.0.0/16
```

## 🐛 Troubleshooting

### Container não inicia

**Verificar logs:**
```bash
docker logs mcp-evolution-api
```

**Verificar variáveis:**
```bash
docker exec mcp-evolution-api env
```

### Erro de permissão

Se houver erro de permissão, verifique:
```bash
# Dar permissão ao diretório
sudo chown -R 1001:1001 ./logs
```

### Container reiniciando continuamente

**Ver últimas falhas:**
```bash
docker events --filter container=mcp-evolution-api
```

**Desabilitar restart:**
```bash
docker update --restart=no mcp-evolution-api
```

### Imagem muito grande

**Ver camadas:**
```bash
docker history mcp-evolution-api:latest
```

**Limpar cache de build:**
```bash
docker builder prune -a
```

## 🔐 Boas Práticas de Segurança

### 1. Não Incluir Secrets na Imagem

❌ **Errado:**
```dockerfile
ENV EVOLUTION_API_KEY=minha-chave-secreta
```

✅ **Correto:**
```bash
docker run -e EVOLUTION_API_KEY=minha-chave ...
```

### 2. Escanear Vulnerabilidades

```bash
# Usando Docker Scout
docker scout cves mcp-evolution-api:latest

# Usando Trivy
trivy image mcp-evolution-api:latest
```

### 3. Use Tags Específicas

❌ **Evite:**
```dockerfile
FROM node:latest
```

✅ **Prefira:**
```dockerfile
FROM node:20-alpine
```

### 4. Minimize Privilégios

✅ O Dockerfile já usa usuário não-root (nodejs)

### 5. Health Checks

✅ Já configurado no Dockerfile e docker-compose.yml

## 📦 Publicar Imagem (Opcional)

### Docker Hub

```bash
# Login
docker login

# Tag
docker tag mcp-evolution-api:latest seu-usuario/mcp-evolution-api:latest
docker tag mcp-evolution-api:latest seu-usuario/mcp-evolution-api:1.0.0

# Push
docker push seu-usuario/mcp-evolution-api:latest
docker push seu-usuario/mcp-evolution-api:1.0.0
```

### GitHub Container Registry

```bash
# Login
echo $GITHUB_TOKEN | docker login ghcr.io -u USERNAME --password-stdin

# Tag
docker tag mcp-evolution-api:latest ghcr.io/seu-usuario/mcp-evolution-api:latest

# Push
docker push ghcr.io/seu-usuario/mcp-evolution-api:latest
```

## 🚀 Deploy em Produção

### Docker Swarm

```bash
docker stack deploy -c docker-compose.yml mcp-stack
```

### Kubernetes

Crie um deployment:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mcp-evolution-api
spec:
  replicas: 2
  selector:
    matchLabels:
      app: mcp-evolution-api
  template:
    metadata:
      labels:
        app: mcp-evolution-api
    spec:
      containers:
      - name: mcp-evolution-api
        image: mcp-evolution-api:latest
        env:
        - name: EVOLUTION_API_URL
          valueFrom:
            secretKeyRef:
              name: evolution-secrets
              key: api-url
        - name: EVOLUTION_API_KEY
          valueFrom:
            secretKeyRef:
              name: evolution-secrets
              key: api-key
        resources:
          limits:
            memory: "512Mi"
            cpu: "1000m"
          requests:
            memory: "256Mi"
            cpu: "500m"
```

## 📚 Próximos Passos

1. **Monitoramento**: Configure Prometheus + Grafana
2. **CI/CD**: Automatize builds com GitHub Actions
3. **Escalabilidade**: Use Kubernetes para múltiplas réplicas
4. **Observabilidade**: Adicione OpenTelemetry

## 🔗 Links Úteis

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose](https://docs.docker.com/compose/)
- [Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Security](https://docs.docker.com/engine/security/)

---

**Dúvidas?** Consulte a [documentação principal](../README.md) ou abra uma issue.
