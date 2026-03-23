# GitHub Actions Workflows

Este diretório contém as pipelines de CI/CD do projeto.

## 📋 Workflows Disponíveis

### 1. CI Pipeline (`ci.yml`)

**Trigger**: Push e Pull Requests para `main` e `develop`

**Etapas**:
- ✅ Checkout do código
- ✅ Setup do Node.js 18.x e 20.x
- ✅ Cache de dependências npm
- ✅ Instalação de dependências
- ✅ Verificação de lint (ESLint)
- ✅ Compilação TypeScript
- ✅ Execução de testes

**Uso**: Validação automática de qualidade do código

---

### 2. Docker Build (`docker-build.yml`)

**Trigger**: 
- Push para `main` e `develop`
- Tags com padrão `v*.*.*`
- Pull Requests para `main`

**Etapas**:
- ✅ Build da imagem Docker
- ✅ Push para GitHub Container Registry (ghcr.io)
- ✅ Scan de vulnerabilidades com Trivy
- ✅ Upload de resultados para GitHub Security
- ✅ Suporte multi-arquitetura (amd64, arm64)

**Tags geradas**:
- `branch-name` - Para branches
- `v1.0.0`, `v1.0`, `v1` - Para tags semver
- `sha-abc123` - SHA do commit

**Uso**: Build e publicação de imagens Docker

---

### 3. Azure Deploy (`azure-deploy.yml`)

**Trigger**:
- Push para `main`
- Tags com padrão `v*.*.*`
- Workflow manual (workflow_dispatch)

**Etapas**:
- ✅ Login no Azure
- ✅ Login no Azure Container Registry
- ✅ Build da imagem Docker
- ✅ Push para ACR
- ✅ Deploy no Azure Web App
- ✅ Configuração de variáveis de ambiente
- ✅ Restart do Web App
- ✅ Verificação do deploy

**Secrets necessários**:
- `AZURE_CREDENTIALS` - Service Principal (JSON completo)
- `ACR_NAME` - Nome do Azure Container Registry
- `AZURE_WEBAPP_NAME` - Nome do Web App
- `AZURE_RESOURCE_GROUP` - Nome do Resource Group
- `EVOLUTION_API_URL` - URL da Evolution API
- `EVOLUTION_API_KEY` - Chave da Evolution API

**Uso**: Deploy automático na Azure Web App

📖 **[Guia completo de configuração →](../../docs/AZURE-DEPLOY.md)**  
📖 **[Como configurar secrets →](../../docs/GITHUB-SECRETS.md)**

---

## 🚀 Como Usar

### Executar CI manualmente

1. Vá para **Actions** no GitHub
2. Selecione **"CI"**
3. Clique em **"Run workflow"**
4. Selecione a branch
5. Clique em **"Run workflow"**

### Executar Docker Build manualmente

1. Vá para **Actions** no GitHub
2. Selecione **"Docker Build and Push"**
3. Clique em **"Run workflow"**
4. Selecione a branch
5. Clique em **"Run workflow"**

### Executar Azure Deploy manualmente

1. Configure os secrets necessários (veja [GITHUB-SECRETS.md](../../docs/GITHUB-SECRETS.md))
2. Vá para **Actions** no GitHub
3. Selecione **"Deploy to Azure Web App"**
4. Clique em **"Run workflow"**
5. Selecione a branch
6. Clique em **"Run workflow"**

---

## 🔧 Manutenção

### Atualizar versão do Node.js

Edite os arquivos de workflow e atualize a matriz de versões:

```yaml
strategy:
  matrix:
    node-version: [18.x, 20.x]  # Adicione novas versões aqui
```

### Adicionar novo workflow

1. Crie um novo arquivo `.yml` neste diretório
2. Siga a estrutura dos workflows existentes
3. Documente o workflow neste README

### Testar workflow localmente

Use [act](https://github.com/nektos/act) para testar workflows localmente:

```bash
# Instalar act
brew install act  # macOS
# ou
sudo apt install act  # Ubuntu

# Executar workflow
act -j ci
act -j build-and-push
```

---

## 📊 Status dos Workflows

Você pode ver o status dos workflows em:

**GitHub**: Repository → Actions

**Badges**: Adicione badges no README principal:

```markdown
![CI](https://github.com/seu-usuario/mcp-evolution-api/workflows/CI/badge.svg)
![Docker](https://github.com/seu-usuario/mcp-evolution-api/workflows/Docker%20Build%20and%20Push/badge.svg)
![Azure Deploy](https://github.com/seu-usuario/mcp-evolution-api/workflows/Deploy%20to%20Azure%20Web%20App/badge.svg)
```

---

## 🔒 Segurança

### Secrets Management

- ✅ Todos os secrets são armazenados criptografados no GitHub
- ✅ Secrets nunca aparecem nos logs
- ✅ Acesso aos secrets é restrito aos workflows

### Scan de Segurança

- ✅ Trivy scanner para vulnerabilidades em imagens Docker
- ✅ Resultados enviados para GitHub Security (SARIF)
- ✅ Dependabot para atualizações de dependências

### Permissões

Os workflows usam permissões mínimas necessárias:

```yaml
permissions:
  contents: read
  packages: write
  security-events: write
```

---

## 📚 Recursos

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Workflow Syntax](https://docs.github.com/en/actions/reference/workflow-syntax-for-github-actions)
- [Azure Actions](https://github.com/Azure/actions)
- [Docker Actions](https://github.com/docker/build-push-action)
- [Trivy Scanner](https://github.com/aquasecurity/trivy-action)

---

## 🤝 Contribuindo

Ao adicionar ou modificar workflows:

1. ✅ Teste localmente com `act` se possível
2. ✅ Documente mudanças neste README
3. ✅ Use permissões mínimas necessárias
4. ✅ Adicione comentários explicativos no workflow
5. ✅ Verifique se os secrets necessários estão documentados

---

**Última atualização**: 2026-03-23
