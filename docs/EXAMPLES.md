# Exemplos de Uso

Este documento fornece exemplos práticos de como usar o MCP Evolution API Server.

## Configuração Inicial

### 1. Instalar Dependências
```bash
npm install
```

### 2. Configurar Variáveis de Ambiente
```bash
cp .env.example .env
```

Edite o arquivo `.env`:
```env
EVOLUTION_API_URL=https://sua-evolution-api.com
EVOLUTION_API_KEY=sua-chave-aqui
DEFAULT_INSTANCE_NAME=minha-instancia
```

### 3. Compilar e Executar
```bash
# Desenvolvimento
npm run dev

# Produção
npm run build
npm start
```

## Usando com Claude Desktop

### Configuração
Adicione ao `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "evolution-api": {
      "command": "node",
      "args": ["/caminho/completo/para/mcp-evolution-api/dist/index.js"],
      "env": {
        "EVOLUTION_API_URL": "https://sua-api.com",
        "EVOLUTION_API_KEY": "sua-chave"
      }
    }
  }
}
```

## Exemplos de Comandos

### 1. Criar uma Nova Instância

**Comando no Claude:**
```
Use a ferramenta create_instance para criar uma nova instância chamada "vendas" com webhook configurado para https://meu-webhook.com/events
```

**Parâmetros:**
```json
{
  "instanceName": "vendas",
  "webhookUrl": "https://meu-webhook.com/events"
}
```

**Resposta Esperada:**
```json
{
  "success": true,
  "data": {
    "instanceName": "vendas",
    "status": "connecting",
    "serverUrl": "https://sua-api.com"
  }
}
```

### 2. Listar Todas as Instâncias

**Comando no Claude:**
```
Liste todas as instâncias do WhatsApp
```

**Resposta Esperada:**
```json
{
  "success": true,
  "data": [
    {
      "instanceName": "vendas",
      "status": "open",
      "profileName": "Minha Empresa"
    },
    {
      "instanceName": "suporte",
      "status": "connecting"
    }
  ]
}
```

### 3. Obter QR Code

**Comando no Claude:**
```
Me mostre o QR Code da instância "vendas"
```

**Parâmetros:**
```json
{
  "instanceName": "vendas"
}
```

**Resposta Esperada:**
```json
{
  "success": true,
  "data": {
    "qrcode": "2@xxxxxxxxxxx...",
    "base64": "data:image/png;base64,iVBORw0KGgoAAAANS..."
  }
}
```

### 4. Verificar Estado de Conexão

**Comando no Claude:**
```
Qual o estado de conexão da instância "vendas"?
```

**Parâmetros:**
```json
{
  "instanceName": "vendas"
}
```

**Resposta Esperada:**
```json
{
  "success": true,
  "data": {
    "instance": "vendas",
    "state": "open"
  }
}
```

### 5. Enviar Mensagem de Texto

**Comando no Claude:**
```
Envie uma mensagem "Olá! Como posso ajudar?" para o número 5511999999999 usando a instância "vendas"
```

**Parâmetros:**
```json
{
  "instanceName": "vendas",
  "number": "5511999999999",
  "text": "Olá! Como posso ajudar?"
}
```

**Resposta Esperada:**
```json
{
  "success": true,
  "data": {
    "key": {
      "remoteJid": "5511999999999@s.whatsapp.net",
      "fromMe": true,
      "id": "ABCD1234..."
    },
    "message": {
      "conversation": "Olá! Como posso ajudar?"
    },
    "messageTimestamp": 1704067200
  }
}
```

### 6. Enviar Imagem

**Comando no Claude:**
```
Envie a imagem https://exemplo.com/produto.jpg com a legenda "Confira nosso novo produto!" para 5511999999999 usando a instância "vendas"
```

**Parâmetros:**
```json
{
  "instanceName": "vendas",
  "number": "5511999999999",
  "mediaUrl": "https://exemplo.com/produto.jpg",
  "mediaType": "image",
  "caption": "Confira nosso novo produto!"
}
```

### 7. Enviar Documento

**Comando no Claude:**
```
Envie o PDF https://exemplo.com/catalogo.pdf para 5511999999999
```

**Parâmetros:**
```json
{
  "instanceName": "vendas",
  "number": "5511999999999",
  "mediaUrl": "https://exemplo.com/catalogo.pdf",
  "mediaType": "document",
  "fileName": "Catalogo_Produtos.pdf"
}
```

## Fluxos Completos

### Fluxo 1: Configurar Nova Instância

```
1. Criar instância: create_instance
   - instanceName: "atendimento"
   
2. Obter QR Code: get_qr_code
   - Escanear com WhatsApp
   
3. Verificar conexão: get_connection_state
   - Aguardar status "open"
   
4. Enviar mensagem de teste: send_text_message
```

### Fluxo 2: Campanha de Marketing

```
1. Listar instâncias: list_instances
   - Escolher a instância ativa
   
2. Para cada contato:
   - Enviar imagem promocional: send_media_message
   - Ou enviar texto: send_text_message
   
3. Monitorar estado: get_connection_state
```

## Casos de Uso Práticos

### 1. Bot de Atendimento

```typescript
// Use o MCP para:
// 1. Criar instância de atendimento
// 2. Configurar webhook para receber mensagens
// 3. Enviar respostas automáticas
```

**Exemplo no Claude:**
```
Crie uma instância chamada "bot-atendimento" com webhook https://meu-servidor.com/webhook e envie uma mensagem de boas-vindas para todos os novos contatos
```

### 2. Notificações Automáticas

```typescript
// Use o MCP para:
// 1. Verificar se instância está conectada
// 2. Enviar notificações por evento
// 3. Enviar documentos/imagens
```

**Exemplo no Claude:**
```
Verifique se a instância "notificacoes" está conectada e envie o relatório https://exemplo.com/relatorio.pdf para o número 5511888888888
```

### 3. Campanha com Mídia

```typescript
// Use o MCP para:
// 1. Enviar imagens de produtos
// 2. Incluir legendas promocionais
// 3. Rastrear envios
```

**Exemplo no Claude:**
```
Envie a imagem promocional https://exemplo.com/black-friday.jpg com a legenda "50% de desconto! Aproveite!" para os seguintes números: 5511999999999, 5511888888888
```

## Tratamento de Erros

### Instância Não Encontrada
```json
{
  "success": false,
  "error": "Instância não encontrada: vendas"
}
```

**Solução:** Verifique o nome da instância com `list_instances`

### Instância Desconectada
```json
{
  "success": false,
  "error": "Instância não está conectada"
}
```

**Solução:** 
1. Obtenha o QR Code com `get_qr_code`
2. Escaneie com WhatsApp
3. Aguarde status "open"

### Número Inválido
```json
{
  "success": false,
  "error": "Número de telefone inválido"
}
```

**Solução:** Use formato internacional (ex: 5511999999999)

## Dicas de Uso

### 1. Sempre Verificar Conexão
Antes de enviar mensagens, verifique se a instância está conectada:
```
Verifique o estado da instância "vendas"
```

### 2. Formato de Números
- Use código do país + DDD + número
- Sem espaços, traços ou parênteses
- Exemplo: `5511999999999`

### 3. URLs de Mídia
- Devem ser URLs públicas e acessíveis
- Formatos suportados:
  - Imagens: JPG, PNG, GIF
  - Vídeos: MP4
  - Áudios: MP3, OGG
  - Documentos: PDF, DOC, TXT, etc.

### 4. Legendas
- Use para contextualizar mídia
- Máximo recomendado: 1024 caracteres

### 5. Nome de Arquivos
- Obrigatório para documentos
- Use nomes descritivos
- Inclua extensão (ex: "relatorio.pdf")

## Integração com Outros Serviços

### Webhook Configuration
```json
{
  "url": "https://seu-servidor.com/webhook",
  "events": [
    "messages.upsert",
    "connection.update",
    "messages.update"
  ]
}
```

### Exemplo de Webhook Handler (Node.js)
```javascript
app.post('/webhook', (req, res) => {
  const { event, data } = req.body;
  
  switch(event) {
    case 'messages.upsert':
      // Nova mensagem recebida
      console.log('Nova mensagem:', data);
      break;
    case 'connection.update':
      // Estado de conexão mudou
      console.log('Conexão:', data);
      break;
  }
  
  res.sendStatus(200);
});
```

## Próximos Passos

1. Explore a [documentação completa da Evolution API](https://doc.evolution-api.com/v2/pt)
2. Leia sobre [Clean Architecture](./ARCHITECTURE.md)
3. Contribua com novos recursos ([guia de contribuição](./CONTRIBUTING.md))

## Suporte

- Documentação: [README.md](../README.md)
- Arquitetura: [ARCHITECTURE.md](./ARCHITECTURE.md)
- Issues: [GitHub Issues](https://github.com/seu-repo/issues)
