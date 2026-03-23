# MCP Evolution API Server

<div align="center">

**Servidor MCP (Model Context Protocol) para integração com Evolution API v2**

[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue.svg)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green.svg)](https://nodejs.org/)
[![Clean Architecture](https://img.shields.io/badge/Architecture-Clean-brightgreen.svg)](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)](https://www.docker.com/)

[Início Rápido](docs/QUICKSTART.md) •
[Arquitetura](docs/ARCHITECTURE.md) •
[Exemplos](docs/EXAMPLES.md) •
[Docker](docs/DOCKER.md) •
[Contribuir](docs/CONTRIBUTING.md)

</div>

---

Servidor MCP para integração completa com a [Evolution API v2](https://doc.evolution-api.com/v2/pt/get-started/introduction), desenvolvido com TypeScript, Node.js e princípios de **Clean Architecture**.

## ✨ Características

- ✅ **Arquitetura Limpa** - Separação clara em camadas (Domain, Application, Infrastructure)
- ✅ **TypeScript** - Type-safe com tipagens completas
- ✅ **Clean Code** - Código organizado, legível e manutenível
- ✅ **MCP SDK** - Integração nativa com Model Context Protocol
- ✅ **Validação** - Validação de dados com Zod
- ✅ **Error Handling** - Tratamento robusto de erros
- ✅ **HTTP Client** - Cliente HTTP configurável com Axios
- ✅ **Docker Ready** - Suporte completo para containers

## 📋 Funcionalidades

### Gerenciamento de Instâncias
- ✅ Criar nova instância do WhatsApp
- ✅ Listar todas as instâncias
- ✅ Obter informações de uma instância
- ✅ Verificar estado de conexão
- ✅ Obter QR Code para conexão

### Envio de Mensagens
- ✅ Enviar mensagens de texto
- ✅ Enviar mensagens de mídia (imagem, vídeo, áudio, documento)

### Extensível
A arquitetura permite fácil adição de novos recursos da Evolution API.

## 🏗️ Arquitetura

```
src/
├── domain/                    # Camada de Domínio
│   ├── entities/             # Entidades do domínio
│   ├── repositories/         # Interfaces de repositórios
│   └── exceptions/           # Exceções do domínio
│
├── application/              # Camada de Aplicação
│   └── use-cases/           # Casos de uso (regras de negócio)
│
├── infrastructure/           # Camada de Infraestrutura
│   ├── http/                # Cliente HTTP
│   └── repositories/        # Implementações dos repositórios
│
├── shared/                   # Código compartilhado
│   └── config/              # Configurações
│
└── index.ts                  # Ponto de entrada do servidor MCP
```

### Camadas

**Domain (Domínio)**
- Define as entidades do negócio (Instance, Message, Contact, etc.)
- Define interfaces dos repositórios (contratos)
- Define exceções específicas do domínio
- Não tem dependências de outras camadas

**Application (Aplicação)**
- Implementa os casos de uso (Use Cases)
- Orquestra a lógica de negócio
- Valida entradas
- Depende apenas da camada de Domínio

**Infrastructure (Infraestrutura)**
- Implementa os repositórios (comunicação com API externa)
- Gerencia HTTP Client
- Trata comunicação com APIs externas
- Depende da camada de Domínio

## 📦 Instalação

### Pré-requisitos
- Node.js >= 18.0.0
- npm ou yarn
- Acesso a uma instância da Evolution API v2

### Passos

1. Clone o repositório:
```bash
git clone <repository-url>
cd mcp-evolution-api
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

4. Edite o arquivo `.env`:
```env
EVOLUTION_API_URL=https://sua-url-da-evolution-api.com
EVOLUTION_API_KEY=sua-chave-de-api-aqui
DEFAULT_INSTANCE_NAME=minha-instancia
```

5. Compile o projeto:
```bash
npm run build
```

## � Segurança

O servidor implementa **múltiplas camadas de segurança** para produção:

- ✅ **Autenticação** - API Keys seguras (256 bits)
- ✅ **Autorização** - RBAC (Admin, User, Readonly)
- ✅ **Rate Limiting** - Proteção contra abuso
- ✅ **Audit Logging** - Rastreabilidade completa
- ✅ **Input Validation** - Sanitização e validação rigorosa
- ✅ **IP Whitelist** - Controle de acesso por origem (opcional)

### ⚡ Início Rápido - Desenvolvimento Local

Para desenvolvimento local **sem segurança** (mais fácil para testar):

```bash
# .env
SECURITY_ENABLED=false
```

⚠️ **NUNCA desabilite a segurança em produção!**

### 🔐 Produção - Com Segurança

Para produção, **sempre** habilite a segurança:

#### 1. Gerar API Keys

```bash
# Gerar key de admin
node scripts/manage-keys.js generate admin "Production Admin Key"

# Gerar key de user
node scripts/manage-keys.js generate user "Application Key"

# Listar keys (mascaradas)
node scripts/manage-keys.js list
```

#### 2. Configurar .env

```bash
# .env
SECURITY_ENABLED=true
MCP_API_KEY=mcp_abc123def456...  # Key gerada acima

# Rate limiting (requisições por minuto)
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_MS=60000

# Audit logging
AUDIT_LOG_ENABLED=true
```

#### 3. Usar a API Key

No Claude Desktop ou cliente MCP:

```json
{
  "mcpServers": {
    "evolution-api": {
      "command": "node",
      "args": ["/path/to/dist/index.js"],
      "env": {
        "MCP_API_KEY": "mcp_your_key_here",
        "EVOLUTION_API_URL": "https://api.example.com",
        "EVOLUTION_API_KEY": "evolution_key_here",
        "SECURITY_ENABLED": "true"
      }
    }
  }
}
```

### 📊 Roles e Permissões

| Role | Criar Instância | Enviar Mensagens | Leitura |
|------|----------------|------------------|---------|
| **ADMIN** | ✅ | ✅ | ✅ |
| **USER** | ❌ | ✅ | ✅ |
| **READONLY** | ❌ | ❌ | ✅ |

### 📚 Documentação Completa

🔒 **[Guia Completo de Segurança →](docs/SECURITY.md)**

Inclui:
- Configuração avançada de API keys
- IP whitelist
- Análise de audit logs
- Troubleshooting de segurança
- Best practices para produção

## �🐳 Usando com Docker

Se preferir usar Docker, veja o guia completo em **[docs/DOCKER.md](docs/DOCKER.md)**.

### Início Rápido com Docker

```bash
# Construir imagem
docker build -t mcp-evolution-api .

# Executar container
docker run -d \
  --name mcp-evolution-api \
  --env-file .env \
  mcp-evolution-api
```

### Com Docker Compose (Recomendado)

```bash
# Iniciar
docker-compose up -d

# Ver logs
docker-compose logs -f

# Parar
docker-compose down
```

📖 **[Guia Completo Docker →](docs/DOCKER.md)**

## ☁️ Deploy na Azure

Faça deploy automático na Azure Web App usando containers:

### Início Rápido

```bash
# Configura recursos Azure (ACR, Web App, etc)
make azure-setup

# Configura GitHub Actions para deploy automático
make azure-github

# Deploy manual (opcional)
make azure-deploy
```

⚡ **[Guia Rápido 5 Minutos →](docs/AZURE-QUICKSTART.md)**

### Pipeline Automática

Após configurar os secrets no GitHub, a pipeline executa automaticamente:

- ✅ Push para branch `main` → deploy automático
- ✅ Tags `v*.*.*` → deploy de versão
- ✅ Workflow manual disponível

### Recursos Criados

- **Azure Container Registry** - Armazenamento de imagens Docker
- **Azure Web App** - Hospedagem do container
- **App Service Plan** - Recursos computacionais
- **GitHub Actions** - CI/CD automático

☁️ **[Guia Completo Azure →](docs/AZURE-DEPLOY.md)** | 📝 **[Cheat Sheet →](docs/AZURE-CHEATSHEET.md)**

## 🎯 Uso

### Modo Desenvolvimento
```bash
npm run dev
```

### Modo Produção
```bash
npm run build
npm start
```

### Configuração no Claude Desktop

Adicione ao seu arquivo de configuração do Claude Desktop (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "evolution-api": {
      "command": "node",
      "args": ["/caminho/absoluto/para/mcp-evolution-api/dist/index.js"],
      "env": {
        "EVOLUTION_API_URL": "https://sua-url.com",
        "EVOLUTION_API_KEY": "sua-chave-aqui"
      }
    }
  }
}
```

## 🔧 Ferramentas MCP Disponíveis

### 1. create_instance
Cria uma nova instância do WhatsApp.

**Parâmetros:**
- `instanceName` (obrigatório): Nome único da instância
- `token` (opcional): Token de autenticação
- `webhookUrl` (opcional): URL para receber webhooks

**Exemplo:**
```typescript
{
  "instanceName": "minha-instancia",
  "token": "meu-token-opcional",
  "webhookUrl": "https://meu-webhook.com"
}
```

### 2. list_instances
Lista todas as instâncias criadas.

**Parâmetros:** Nenhum

### 3. get_instance_info
Obtém informações detalhadas de uma instância.

**Parâmetros:**
- `instanceName` (obrigatório): Nome da instância

### 4. get_connection_state
Verifica o estado de conexão de uma instância.

**Parâmetros:**
- `instanceName` (obrigatório): Nome da instância

### 5. get_qr_code
Obtém o QR Code para conectar ao WhatsApp.

**Parâmetros:**
- `instanceName` (obrigatório): Nome da instância

### 6. send_text_message
Envia uma mensagem de texto.

**Parâmetros:**
- `instanceName` (obrigatório): Nome da instância
- `number` (obrigatório): Número do destinatário (ex: 5511999999999)
- `text` (obrigatório): Texto da mensagem

**Exemplo:**
```typescript
{
  "instanceName": "minha-instancia",
  "number": "5511999999999",
  "text": "Olá! Esta é uma mensagem de teste."
}
```

### 7. send_media_message
Envia uma mensagem de mídia.

**Parâmetros:**
- `instanceName` (obrigatório): Nome da instância
- `number` (obrigatório): Número do destinatário
- `mediaUrl` (obrigatório): URL pública da mídia
- `mediaType` (obrigatório): Tipo (image, video, audio, document)
- `caption` (opcional): Legenda
- `fileName` (opcional): Nome do arquivo

**Exemplo:**
```typescript
{
  "instanceName": "minha-instancia",
  "number": "5511999999999",
  "mediaUrl": "https://exemplo.com/imagem.jpg",
  "mediaType": "image",
  "caption": "Confira esta imagem!"
}
```

## 🔨 Scripts Disponíveis

- `npm run build` - Compila o TypeScript para JavaScript
- `npm run dev` - Executa em modo desenvolvimento com tsx
- `npm start` - Executa a versão compilada
- `npm run watch` - Compila em modo watch
- `npm run lint` - Executa o linter

### 🛠️ Ferramentas Auxiliares

**Makefile (Recomendado):**
```bash
make help           # Ver todos os comandos disponíveis
make setup          # Setup completo do projeto
make dev            # Executar em desenvolvimento
make docker-build   # Construir imagem Docker
make compose-up     # Iniciar com docker-compose
```

**Script Helper Docker:**
```bash
./docker-helper.sh help     # Ver ajuda
./docker-helper.sh build    # Construir imagem
./docker-helper.sh start    # Iniciar container
./docker-helper.sh logs     # Ver logs
```

## 🧪 Testes

Para adicionar testes:

```bash
npm install --save-dev jest @types/jest ts-jest
```

Execute os testes:
```bash
npm test
```

## 📚 Documentação

### 📖 Guias Completos

| Documento | Descrição |
|-----------|-----------|
| **[Início Rápido](docs/QUICKSTART.md)** | Configure e execute em 5 minutos |
| **[Arquitetura](docs/ARCHITECTURE.md)** | Entenda a Clean Architecture do projeto |
| **[Exemplos de Uso](docs/EXAMPLES.md)** | Exemplos práticos de todas as funcionalidades |
| **[Guia Docker](docs/DOCKER.md)** | Como usar com Docker e containers |
| **[🔒 Segurança](docs/SECURITY.md)** | **Guia completo de segurança e proteção** |
| **[🔒 Security Quick Ref](docs/SECURITY-QUICKREF.md)** | **Referência rápida de comandos de segurança** |
| **[Azure Quick Start](docs/AZURE-QUICKSTART.md)** | Deploy na Azure em 5 minutos |
| **[Deploy Azure](docs/AZURE-DEPLOY.md)** | Guia completo de deploy na Azure Web App |
| **[Azure Cheat Sheet](docs/AZURE-CHEATSHEET.md)** | Referência rápida de comandos Azure |
| **[GitHub Secrets](docs/GITHUB-SECRETS.md)** | Como configurar secrets para CI/CD |
| **[Estrutura do Projeto](docs/PROJECT_STRUCTURE.md)** | Navegação completa da estrutura |
| **[Guia de Contribuição](docs/CONTRIBUTING.md)** | Como contribuir com o projeto |
| **[Changelog](docs/CHANGELOG.md)** | Histórico de versões e mudanças |

### 🔗 Links Externos

- [Evolution API v2 - Documentação Oficial](https://doc.evolution-api.com/v2/pt/get-started/introduction)
- [Evolution API - Referência da API](https://doc.evolution-api.com/v2/api-reference/get-information)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [Clean Architecture - Uncle Bob](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)

## 🤝 Contribuindo

Contribuições são bem-vindas! Consulte o [Guia de Contribuição](docs/CONTRIBUTING.md) para entender o processo e os padrões do projeto.

### Adicionando Novos Recursos

Siga a ordem das camadas da Clean Architecture:

1. **Domain** - Defina entidades e interfaces
2. **Application** - Crie o Use Case
3. **Infrastructure** - Implemente no repositório
4. **MCP Server** - Registre a ferramenta

📖 Veja exemplos detalhados no [Guia de Contribuição](docs/CONTRIBUTING.md).

## 📄 Licença

Este projeto está licenciado sob a [MIT License](LICENSE).

## 🙏 Agradecimentos

Desenvolvido com ❤️ seguindo princípios de **Clean Architecture** e **Clean Code**.

---

<div align="center">

**[⬆ Voltar ao Topo](#mcp-evolution-api-server)**

</div>
