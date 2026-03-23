# 📂 Estrutura de Arquivos

```
mcp-evolution-api/
│
├── 📄 README.md                          # Documentação principal do projeto
│
├── 📁 docs/                              # 📚 Toda a documentação
│   ├── README.md                         # Índice da documentação
│   ├── QUICKSTART.md                     # Guia de início rápido (5 min)
│   ├── ARCHITECTURE.md                   # Documentação da arquitetura
│   ├── PROJECT_STRUCTURE.md              # Estrutura detalhada do projeto
│   ├── EXAMPLES.md                       # Exemplos práticos de uso
│   ├── DOCKER.md                         # Guia completo Docker
│   ├── DOCKER-FILES.md                   # Referência arquivos Docker
│   ├── CONTRIBUTING.md                   # Guia de contribuição
│   └── CHANGELOG.md                      # Histórico de versões
│
├── 📁 src/                               # 💻 Código-fonte
│   │
│   ├── 📁 domain/                        # 🎯 Camada de Domínio
│   │   ├── entities/
│   │   │   └── Instance.ts               # Entidades do negócio
│   │   ├── repositories/
│   │   │   └── IEvolutionApiRepository.ts # Interfaces (contratos)
│   │   └── exceptions/
│   │       └── DomainExceptions.ts       # Exceções do domínio
│   │
│   ├── 📁 application/                   # 🔄 Camada de Aplicação
│   │   └── use-cases/                    # Casos de uso
│   │       ├── CreateInstanceUseCase.ts
│   │       ├── ListInstancesUseCase.ts
│   │       ├── GetInstanceInfoUseCase.ts
│   │       ├── GetConnectionStateUseCase.ts
│   │       ├── GetQRCodeUseCase.ts
│   │       ├── SendTextMessageUseCase.ts
│   │       └── SendMediaMessageUseCase.ts
│   │
│   ├── 📁 infrastructure/                # 🔌 Camada de Infraestrutura
│   │   ├── http/
│   │   │   └── HttpClient.ts             # Cliente HTTP (Axios)
│   │   └── repositories/
│   │       └── EvolutionApiRepository.ts # Implementação do repositório
│   │
│   ├── 📁 shared/                        # 📦 Código compartilhado
│   │   └── config/
│   │       └── env.ts                    # Configurações e validação
│   │
│   └── 📄 index.ts                       # 🚀 Servidor MCP (entry point)
│
├── 🐳 Docker                             # Arquivos Docker
│   ├── Dockerfile                        # Imagem de produção (multi-stage)
│   ├── Dockerfile.dev                    # Imagem de desenvolvimento
│   ├── docker-compose.yml                # Compose produção
│   ├── docker-compose.dev.yml            # Compose desenvolvimento
│   ├── .dockerignore                     # Arquivos ignorados no build
│   └── docker-helper.sh                  # Script auxiliar Docker
│
├── ⚙️ Configuração                       # Arquivos de configuração
│   ├── package.json                      # Dependências e scripts npm
│   ├── package-lock.json                 # Lock de dependências
│   ├── tsconfig.json                     # Configuração TypeScript
│   ├── .eslintrc.cjs                     # Configuração ESLint
│   ├── .env.example                      # Exemplo de variáveis de ambiente
│   ├── .gitignore                        # Arquivos ignorados pelo Git
│   └── Makefile                          # Comandos make automatizados
│
├── 🔧 CI/CD                              # Integração Contínua
│   └── .github/
│       └── workflows/
│           ├── ci.yml                    # Testes e lint
│           └── docker-build.yml          # Build e push Docker
│
└── 📦 Gerados (não versionados)
    ├── node_modules/                     # Dependências instaladas
    ├── dist/                             # Código compilado (JS)
    └── .env                              # Variáveis de ambiente (local)
```

## 📊 Estatísticas do Projeto

### Código-fonte
- **Total de arquivos TypeScript**: 14 arquivos
- **Camadas**: 3 (Domain, Application, Infrastructure)
- **Use Cases**: 7 implementados
- **Ferramentas MCP**: 7 disponíveis

### Documentação
- **Arquivos de documentação**: 9 arquivos
- **Páginas de documentação**: ~100 páginas
- **Exemplos de código**: 20+ exemplos

### Docker
- **Dockerfiles**: 2 (produção + dev)
- **Docker Compose**: 2 configurações
- **Scripts auxiliares**: 1 helper script
- **CI/CD workflows**: 2 workflows

### Configuração
- **Gerenciadores de pacotes**: npm
- **Linters**: ESLint
- **Type checking**: TypeScript strict mode
- **Testes**: Jest (configurável)

## 🎯 Arquivos Principais

### Para Começar
1. **README.md** - Leia primeiro
2. **docs/QUICKSTART.md** - Configure em 5 minutos
3. **.env.example** - Template de configuração

### Para Desenvolver
1. **src/index.ts** - Entry point do servidor
2. **src/domain/** - Entenda as regras de negócio
3. **src/application/** - Veja os casos de uso
4. **docs/ARCHITECTURE.md** - Entenda a arquitetura

### Para Deploy
1. **Dockerfile** - Imagem de produção
2. **docker-compose.yml** - Orquestração
3. **docs/DOCKER.md** - Guia de deployment

### Para Contribuir
1. **docs/CONTRIBUTING.md** - Padrões e processos
2. **docs/ARCHITECTURE.md** - Entenda o design
3. **.eslintrc.cjs** - Regras de código

## 📏 Tamanho dos Arquivos

### Código-fonte (~20 KB)
```
src/
├── domain/         ~5 KB
├── application/    ~8 KB
├── infrastructure/ ~6 KB
└── shared/         ~1 KB
```

### Documentação (~60 KB)
```
docs/
├── ARCHITECTURE.md         ~10 KB
├── PROJECT_STRUCTURE.md    ~13 KB
├── CONTRIBUTING.md         ~9 KB
├── DOCKER.md              ~9 KB
├── EXAMPLES.md            ~8 KB
├── QUICKSTART.md          ~6 KB
├── DOCKER-FILES.md        ~5 KB
├── CHANGELOG.md           ~1.5 KB
└── README.md              ~4 KB
```

### Configuração (~15 KB)
```
├── package.json      ~1.5 KB
├── tsconfig.json     ~1 KB
├── Dockerfile        ~1.2 KB
├── docker-compose    ~2.5 KB
└── Makefile          ~3.3 KB
```

## 🔗 Navegação Rápida

### Por Funcionalidade

**Criar Instância:**
- Domain: `src/domain/repositories/IEvolutionApiRepository.ts`
- Application: `src/application/use-cases/CreateInstanceUseCase.ts`
- Infrastructure: `src/infrastructure/repositories/EvolutionApiRepository.ts`
- Docs: `docs/EXAMPLES.md#1-criar-uma-nova-instância`

**Enviar Mensagem:**
- Domain: `src/domain/repositories/IEvolutionApiRepository.ts`
- Application: `src/application/use-cases/SendTextMessageUseCase.ts`
- Infrastructure: `src/infrastructure/repositories/EvolutionApiRepository.ts`
- Docs: `docs/EXAMPLES.md#5-enviar-mensagem-de-texto`

**Docker:**
- Build: `Dockerfile`
- Compose: `docker-compose.yml`
- Helper: `docker-helper.sh`
- Docs: `docs/DOCKER.md`

### Por Tipo de Tarefa

**Entender o projeto:**
1. `README.md`
2. `docs/ARCHITECTURE.md`
3. `docs/PROJECT_STRUCTURE.md`

**Começar a usar:**
1. `docs/QUICKSTART.md`
2. `.env.example`
3. `docs/EXAMPLES.md`

**Desenvolver:**
1. `docs/CONTRIBUTING.md`
2. `src/domain/`
3. `src/application/`

**Deploy:**
1. `docs/DOCKER.md`
2. `Dockerfile`
3. `docker-compose.yml`

---

<div align="center">

**[📚 Voltar para Documentação](docs/README.md)** • **[🏠 README Principal](README.md)**

</div>
