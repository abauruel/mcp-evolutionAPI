# 🚀 Guia de Início Rápido

Este guia vai te ajudar a colocar o MCP Evolution API Server em funcionamento em poucos minutos.

## ⚡ Início Rápido (5 minutos)

### 1️⃣ Instalar Dependências
```bash
npm install
```

> **Nota:** Se você encontrar erros, certifique-se de ter Node.js >= 18.0.0 instalado.

### 2️⃣ Configurar Environment
```bash
cp .env.example .env
```

Edite o arquivo `.env`:
```env
EVOLUTION_API_URL=https://sua-evolution-api.com
EVOLUTION_API_KEY=sua-chave-de-api
DEFAULT_INSTANCE_NAME=minha-instancia
```

> **Importante:** Obtenha suas credenciais da Evolution API antes de continuar.

### 3️⃣ Compilar o Projeto
```bash
npm run build
```

Isso irá gerar a pasta `dist/` com o código JavaScript compilado.

### 4️⃣ Testar (Opcional)
```bash
npm run dev
```

Se tudo estiver correto, você verá:
```
Evolution API MCP Server rodando...
```

Use `Ctrl+C` para parar o servidor.

## 🎯 Configurar no Claude Desktop

### Localizar o Arquivo de Configuração

**macOS:**
```
~/Library/Application Support/Claude/claude_desktop_config.json
```

**Windows:**
```
%APPDATA%\Claude\claude_desktop_config.json
```

**Linux:**
```
~/.config/Claude/claude_desktop_config.json
```

### Adicionar a Configuração

Abra o arquivo `claude_desktop_config.json` e adicione:

```json
{
  "mcpServers": {
    "evolution-api": {
      "command": "node",
      "args": ["/CAMINHO/COMPLETO/PARA/mcp-evolution-api/dist/index.js"],
      "env": {
        "EVOLUTION_API_URL": "https://sua-evolution-api.com",
        "EVOLUTION_API_KEY": "sua-chave-aqui"
      }
    }
  }
}
```

> **Importante:** Substitua `/CAMINHO/COMPLETO/PARA/` pelo caminho absoluto correto no seu sistema.

**Exemplo de caminho completo:**
- macOS/Linux: `/home/usuario/projetos/mcp-evolution-api/dist/index.js`
- Windows: `C:\\Users\\usuario\\projetos\\mcp-evolution-api\\dist\\index.js`

### Reiniciar o Claude Desktop

Feche e abra o Claude Desktop novamente para carregar a configuração.

## ✅ Verificar se Funcionou

No Claude Desktop, você deve ver ferramentas disponíveis com ícone de "martelo" 🔨:

- `create_instance`
- `list_instances`
- `get_instance_info`
- `get_connection_state`
- `get_qr_code`
- `send_text_message`
- `send_media_message`

## 🧪 Primeiro Teste

### Teste 1: Listar Instâncias

No Claude Desktop, digite:
```
Liste todas as instâncias do WhatsApp
```

Resposta esperada:
```json
{
  "success": true,
  "data": [...]
}
```

### Teste 2: Criar uma Instância

No Claude Desktop, digite:
```
Crie uma instância chamada "teste"
```

Resposta esperada:
```json
{
  "success": true,
  "data": {
    "instanceName": "teste",
    "status": "connecting"
  }
}
```

### Teste 3: Obter QR Code

No Claude Desktop, digite:
```
Me mostre o QR Code da instância "teste"
```

A resposta incluirá um QR Code que você pode escanear com o WhatsApp.

## 🐛 Solução de Problemas

### Erro: "Cannot find module"
**Solução:** Execute `npm install` novamente.

### Erro: "EVOLUTION_API_URL is required"
**Solução:** Verifique se o arquivo `.env` está configurado corretamente.

### Claude não mostra as ferramentas
**Soluções:**
1. Verifique se o caminho no `claude_desktop_config.json` está correto (use caminho absoluto)
2. Verifique se executou `npm run build`
3. Reinicie completamente o Claude Desktop
4. Verifique os logs do Claude (Help → View Logs)

### Erro: "Connection refused"
**Solução:** Verifique se a URL da Evolution API está correta e acessível.

### Erro: "Unauthorized"
**Solução:** Verifique se a API Key está correta.

## 📚 Próximos Passos

### 1. Ler a Documentação
- [README.md](../README.md) - Visão geral completa
- [EXAMPLES.md](./EXAMPLES.md) - Exemplos práticos de uso
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Entender a arquitetura

### 2. Explorar Funcionalidades

**Gerenciar Instâncias:**
```
- Crie uma instância chamada "vendas"
- Liste todas as instâncias
- Verifique o estado da instância "vendas"
```

**Enviar Mensagens:**
```
- Envie "Olá!" para 5511999999999 usando a instância "vendas"
- Envie a imagem https://exemplo.com/foto.jpg para 5511888888888
```

### 3. Integrar com seu Sistema

**Webhook:** Configure webhooks para receber eventos do WhatsApp.

**Automatização:** Integre com seus sistemas para enviar notificações automáticas.

**Bot:** Crie um bot de atendimento automático.

## 🔧 Comandos Úteis

```bash
# Desenvolvimento com hot reload
npm run dev

# Compilar para produção
npm run build

# Executar versão compilada
npm start

# Verificar código
npm run lint

# Compilar em modo watch
npm run watch
```

## 📖 Estrutura Rápida

```
mcp-evolution-api/
├── src/
│   ├── domain/          # Entidades e interfaces
│   ├── application/     # Casos de uso
│   ├── infrastructure/  # HTTP e API
│   └── index.ts        # Servidor MCP
├── dist/               # Código compilado
├── .env                # Suas configurações
└── package.json        # Dependências
```

## 💡 Dicas

### 1. Use Nomes Descritivos para Instâncias
```
✅ Bom: "vendas", "suporte", "marketing"
❌ Evite: "inst1", "teste123", "aaa"
```

### 2. Sempre Verifique a Conexão
Antes de enviar mensagens, verifique se a instância está conectada:
```
Verifique o estado da instância "vendas"
```

### 3. Formato de Números
Use código do país + DDD + número (sem espaços):
```
✅ Correto: 5511999999999
❌ Errado: +55 11 99999-9999
```

### 4. URLs de Mídia
Use URLs públicas e acessíveis:
```
✅ Correto: https://exemplo.com/imagem.jpg
❌ Errado: localhost/imagem.jpg
❌ Errado: file:///C:/imagem.jpg
```

## 🆘 Precisa de Ajuda?

1. **Documentação**: Leia os arquivos MD no diretório raiz
2. **Issues**: Abra uma issue no GitHub
3. **Logs**: Verifique os logs do Claude Desktop (Help → View Logs)
4. **Evolution API**: Consulte a [documentação oficial](https://doc.evolution-api.com/v2/pt)

## 🎉 Tudo Pronto!

Agora você está pronto para usar o MCP Evolution API Server!

Experimente criar sua primeira instância e enviar mensagens via Claude Desktop.

**Bom uso! 🚀**

---

**Links Rápidos:**
- [README Completo](../README.md)
- [Exemplos de Uso](./EXAMPLES.md)
- [Arquitetura](./ARCHITECTURE.md)
- [Como Contribuir](./CONTRIBUTING.md)
