# 🔧 Configuração do MCP Server

## ⚠️ Problema Comum

Se você viu este erro ao iniciar o servidor MCP:

```
Error: Cannot find module '/home/abauruel/www/evolutionAPI/mcp-avolution-api/dist/index.js'
```

Isso significa que o projeto TypeScript não foi compilado ainda.

## ✅ Solução

### 1. Compile o Projeto

**Sempre compile o projeto antes de usar o servidor MCP:**

```bash
cd /home/abauruel/www/evolutionAPI/mcp-avolution-api
npm run build
```

Isso irá gerar a pasta `dist/` com os arquivos JavaScript compilados.

### 2. Verifique a Compilação

```bash
ls -la dist/
```

Você deve ver:
```
dist/
├── index.js          ✅ Arquivo principal
├── index.js.map      
├── application/      
├── domain/           
├── infrastructure/   
└── shared/           
```

## 📝 Configuração do MCP

### VS Code MCP Extension

Arquivo: `.vscode/mcp.json`

```json
{
  "servers": {
    "evolution-api": {
      "type": "stdio",
      "command": "node",
      "args": ["/home/abauruel/www/evolutionAPI/mcp-avolution-api/dist/index.js"],
      "env": {
        "EVOLUTION_API_URL": "http://sua-api-url",
        "EVOLUTION_API_KEY": "sua-chave-aqui"
      }
    }
  },
  "inputs": []
}
```

**⚠️ IMPORTANTE:** O caminho deve apontar para `dist/index.js`, não para a raiz do projeto!

### Claude Desktop

Arquivo: `claude_desktop_config.json`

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

**Conteúdo:**

```json
{
  "mcpServers": {
    "evolution-api": {
      "command": "node",
      "args": ["/caminho/completo/para/mcp-evolution-api/dist/index.js"],
      "env": {
        "EVOLUTION_API_URL": "http://sua-api-url",
        "EVOLUTION_API_KEY": "sua-chave-aqui"
      }
    }
  }
}
```

## 🚀 Fluxo de Trabalho Recomendado

### Desenvolvimento

```bash
# 1. Instalar dependências (primeira vez)
npm install

# 2. Compilar o projeto
npm run build

# 3. Iniciar o servidor MCP
# (via VS Code MCP extension ou Claude Desktop)
```

### Modo Watch (Desenvolvimento)

Para recompilar automaticamente quando houver mudanças:

```bash
npm run watch
```

**Nota:** Você precisará reiniciar o servidor MCP após cada recompilação.

### Desenvolvimento com Hot Reload (Alternativa)

Use o modo desenvolvimento que não precisa de compilação:

**VS Code MCP:**
```json
{
  "servers": {
    "evolution-api-dev": {
      "type": "stdio",
      "command": "npx",
      "args": ["tsx", "src/index.ts"],
      "cwd": "/home/abauruel/www/evolutionAPI/mcp-avolution-api",
      "env": {
        "EVOLUTION_API_URL": "http://sua-api-url",
        "EVOLUTION_API_KEY": "sua-chave-aqui"
      }
    }
  }
}
```

**Claude Desktop:**
```json
{
  "mcpServers": {
    "evolution-api-dev": {
      "command": "npx",
      "args": ["tsx", "/caminho/completo/src/index.ts"],
      "env": {
        "EVOLUTION_API_URL": "http://sua-api-url",
        "EVOLUTION_API_KEY": "sua-chave-aqui"
      }
    }
  }
}
```

## 🔍 Verificação

### Testar Manualmente

```bash
# Executar diretamente
node dist/index.js
```

Se funcionar corretamente, você verá:
```
Evolution API MCP Server rodando...
```

Use `Ctrl+C` para parar.

### Verificar Conexão com Evolution API

```bash
# Teste básico de conexão
curl -H "apikey: sua-chave" http://sua-api-url/instance/fetchInstances
```

## 🐛 Troubleshooting

### Erro: Module not found

**Problema:**
```
Error: Cannot find module '/path/to/dist/index.js'
```

**Solução:**
```bash
npm run build
```

### Erro: Cannot find package @modelcontextprotocol/sdk

**Problema:**
```
Error: Cannot find module '@modelcontextprotocol/sdk'
```

**Solução:**
```bash
npm install
```

### Erro: Evolution API connection refused

**Problema:**
```
Error: connect ECONNREFUSED
```

**Solução:**
- Verifique se `EVOLUTION_API_URL` está correto
- Verifique se a Evolution API está rodando
- Teste a conexão: `curl http://sua-api-url`

### Erro: Authentication failed

**Problema:**
```
Error: 401 Unauthorized
```

**Solução:**
- Verifique se `EVOLUTION_API_KEY` está correto
- Teste com curl: `curl -H "apikey: sua-chave" http://sua-api-url`

### MCP Server não aparece no VS Code

**Solução:**
1. Verifique se o arquivo `.vscode/mcp.json` existe
2. Recarregue a janela do VS Code (Cmd/Ctrl + Shift + P → "Reload Window")
3. Verifique os logs da extensão MCP

### MCP Server não aparece no Claude Desktop

**Solução:**
1. Verifique o caminho do arquivo `claude_desktop_config.json`
2. Verifique se o JSON está válido
3. Reinicie completamente o Claude Desktop
4. Verifique os logs (Help → View Logs)

## 📋 Checklist de Configuração

- [ ] Dependências instaladas (`npm install`)
- [ ] Projeto compilado (`npm run build`)
- [ ] Arquivo `dist/index.js` existe
- [ ] Arquivo de configuração MCP criado (`.vscode/mcp.json` ou `claude_desktop_config.json`)
- [ ] Caminho no arquivo de configuração aponta para `dist/index.js`
- [ ] Variáveis de ambiente configuradas (`EVOLUTION_API_URL` e `EVOLUTION_API_KEY`)
- [ ] Evolution API está acessível
- [ ] VS Code/Claude Desktop reiniciado

## 🎯 Configuração Rápida

```bash
# Setup completo
cd /home/abauruel/www/evolutionAPI/mcp-avolution-api
npm install
npm run build

# Configurar .vscode/mcp.json (editar manualmente)
# Reiniciar VS Code ou Claude Desktop
```

## 📚 Referências

- [Documentação Principal](../README.md)
- [Início Rápido](./QUICKSTART.md)
- [Exemplos de Uso](./EXAMPLES.md)

---

<div align="center">

**[⬆ Voltar para Documentação](README.md)**

</div>
