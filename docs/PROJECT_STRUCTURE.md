# Estrutura do Projeto

```
mcp-evolution-api/
│
├── src/                                    # Código-fonte
│   ├── domain/                            # 🎯 CAMADA DE DOMÍNIO
│   │   ├── entities/                      # Entidades do negócio
│   │   │   └── Instance.ts               # Instance, Message, Contact, etc.
│   │   ├── repositories/                  # Interfaces (contratos)
│   │   │   └── IEvolutionApiRepository.ts
│   │   └── exceptions/                    # Exceções do domínio
│   │       └── DomainExceptions.ts
│   │
│   ├── application/                       # 🔄 CAMADA DE APLICAÇÃO
│   │   └── use-cases/                    # Casos de uso
│   │       ├── CreateInstanceUseCase.ts
│   │       ├── ListInstancesUseCase.ts
│   │       ├── GetInstanceInfoUseCase.ts
│   │       ├── GetConnectionStateUseCase.ts
│   │       ├── GetQRCodeUseCase.ts
│   │       ├── SendTextMessageUseCase.ts
│   │       └── SendMediaMessageUseCase.ts
│   │
│   ├── infrastructure/                    # 🔌 CAMADA DE INFRAESTRUTURA
│   │   ├── http/
│   │   │   └── HttpClient.ts             # Cliente HTTP (Axios)
│   │   └── repositories/
│   │       └── EvolutionApiRepository.ts # Implementação do repositório
│   │
│   ├── shared/                            # 📦 CÓDIGO COMPARTILHADO
│   │   └── config/
│   │       └── env.ts                    # Configurações e variáveis
│   │
│   └── index.ts                           # 🚀 SERVIDOR MCP (entry point)
│
├── dist/                                  # Código compilado (gerado)
│
├── node_modules/                          # Dependências (gerado)
│
├── .env                                   # Variáveis de ambiente (não versionado)
├── .env.example                           # Exemplo de variáveis de ambiente
├── .eslintrc.cjs                          # Configuração do ESLint
├── .gitignore                             # Arquivos ignorados pelo Git
│
├── package.json                           # Dependências e scripts
├── tsconfig.json                          # Configuração do TypeScript
│
├── README.md                              # 📘 Documentação principal
├── ARCHITECTURE.md                        # 🏗️ Documentação da arquitetura
├── CONTRIBUTING.md                        # 🤝 Guia de contribuição
├── EXAMPLES.md                            # 💡 Exemplos de uso
├── CHANGELOG.md                           # 📝 Histórico de versões
└── PROJECT_STRUCTURE.md                   # 📂 Este arquivo
```

## Descrição das Camadas

### 🎯 Domain Layer (Domínio)
**Localização:** `src/domain/`

**Propósito:** Núcleo do negócio, independente de tecnologias externas

**Contém:**
- **Entities**: Modelos de dados (Instance, Message, Contact)
- **Repositories**: Interfaces que definem contratos
- **Exceptions**: Erros específicos do domínio

**Regras:**
- ❌ NÃO depende de outras camadas
- ✅ Contém apenas lógica de negócio pura
- ✅ Define o "O QUE" fazer, não "COMO" fazer

### 🔄 Application Layer (Aplicação)
**Localização:** `src/application/`

**Propósito:** Casos de uso e orquestração da lógica de negócio

**Contém:**
- **Use Cases**: Implementam operações específicas do sistema

**Responsabilidades:**
1. Validar entradas
2. Aplicar regras de negócio
3. Orquestrar chamadas ao domínio
4. Retornar resultados formatados

**Regras:**
- ✅ Depende APENAS do Domain
- ❌ NÃO conhece Infrastructure
- ✅ Fácil de testar (mocks)

### 🔌 Infrastructure Layer (Infraestrutura)
**Localização:** `src/infrastructure/`

**Propósito:** Implementações técnicas e comunicação externa

**Contém:**
- **HTTP Client**: Comunicação REST com APIs
- **Repositories**: Implementações concretas dos contratos do Domain

**Responsabilidades:**
1. Fazer chamadas HTTP
2. Tratar erros de rede
3. Transformar dados externos para o formato do domínio
4. Gerenciar conexões

**Regras:**
- ✅ Implementa interfaces do Domain
- ✅ Pode usar bibliotecas externas
- ✅ Isola detalhes técnicos

### 📦 Shared Layer (Compartilhado)
**Localização:** `src/shared/`

**Propósito:** Código comum entre camadas

**Contém:**
- **Config**: Configurações e variáveis de ambiente
- **Utils**: Utilitários (se necessário)

### 🚀 Entry Point
**Arquivo:** `src/index.ts`

**Propósito:** Ponto de entrada do servidor MCP

**Responsabilidades:**
1. Configurar servidor MCP
2. Instanciar dependências (DI)
3. Registrar ferramentas
4. Iniciar servidor

## Fluxo de Dados

```
┌─────────────────────────────────────────────────────────┐
│                   MCP Client (Claude)                   │
│                     Faz requisição                      │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│               src/index.ts (MCP Server)                 │
│         Recebe requisição e roteia para Use Case        │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│        src/application/use-cases/XxxUseCase.ts          │
│              1. Valida entrada                          │
│              2. Aplica regras de negócio                │
│              3. Chama repositório                       │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│  src/infrastructure/repositories/EvolutionApiRepo.ts    │
│              1. Faz chamada HTTP                        │
│              2. Trata erros                             │
│              3. Retorna resultado                       │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│            Evolution API (Serviço Externo)              │
└─────────────────────────────────────────────────────────┘
```

## Dependências

```
          ┌───────────┐
          │  Domain   │ ◄─── Núcleo (sem dependências)
          └─────┬─────┘
                │
          depende de
                │
                ▼
        ┌───────────────┐
        │  Application  │ ◄─── Usa interfaces do Domain
        └───────┬───────┘
                │
          usa (interface)
                │
                ▼
      ┌──────────────────┐
      │  Infrastructure  │ ◄─── Implementa interfaces
      └──────────────────┘
                │
          implementa
                │
                ▼
        Evolution API v2
```

## Arquivos de Configuração

### package.json
Define dependências e scripts:
- `npm run dev` → Desenvolvimento
- `npm run build` → Compilar
- `npm start` → Executar produção
- `npm run lint` → Verificar código

### tsconfig.json
Configuração do TypeScript:
- `target`: ES2022
- `module`: Node16
- Path aliases configurados
- Strict mode habilitado

### .eslintrc.cjs
Regras de qualidade de código:
- TypeScript ESLint
- Regras customizadas
- Avisos configurados

## Convenções de Nomenclatura

### Arquivos
- **Use Cases**: `XxxUseCase.ts` (PascalCase + UseCase)
- **Interfaces**: `IXxxRepository.ts` (I prefix)
- **Entities**: `Xxx.ts` (PascalCase)
- **Config**: `xxx.ts` (camelCase)

### Classes
- **Classes**: `PascalCase`
- **Interfaces**: `IPascalCase` (I prefix)
- **Tipos/Enums**: `PascalCase`

### Variáveis/Funções
- **Variáveis**: `camelCase`
- **Funções**: `camelCase`
- **Constantes**: `UPPER_SNAKE_CASE` ou `camelCase`

## Como Navegar no Projeto

### 1. Entender o Domínio
Comece por: `src/domain/entities/Instance.ts`
- Veja as entidades principais
- Entenda os conceitos de negócio

### 2. Ver Contratos
Vá para: `src/domain/repositories/IEvolutionApiRepository.ts`
- Veja quais operações são possíveis
- Entenda as assinaturas dos métodos

### 3. Estudar Use Cases
Explore: `src/application/use-cases/`
- Veja como cada operação é implementada
- Entenda as validações
- Veja a orquestração

### 4. Implementação Técnica
Analise: `src/infrastructure/repositories/EvolutionApiRepository.ts`
- Veja como as interfaces são implementadas
- Entenda a comunicação HTTP
- Veja o tratamento de erros

### 5. Entry Point
Finalmente: `src/index.ts`
- Veja como tudo se conecta
- Entenda o registro de ferramentas MCP
- Veja a inicialização

## Adicionando Novos Recursos

### Checklist de Implementação

```
□ 1. Domain: Adicionar interface no IEvolutionApiRepository
□ 2. Domain: Criar entidade (se necessário)
□ 3. Application: Criar Use Case
□ 4. Infrastructure: Implementar no Repository
□ 5. MCP Server: Registrar ferramenta no index.ts
□ 6. Testar
□ 7. Documentar
```

### Exemplo Prático

**Feature:** Deletar mensagem

```typescript
// 1. Domain
interface IEvolutionApiRepository {
  deleteMessage(instance: string, id: string): Promise<ApiResponse<void>>;
}

// 2. Application
class DeleteMessageUseCase {
  async execute(instance: string, id: string) {
    // validações...
    return await this.repository.deleteMessage(instance, id);
  }
}

// 3. Infrastructure
class EvolutionApiRepository {
  async deleteMessage(instance: string, id: string) {
    await this.httpClient.delete(`/message/${instance}/${id}`);
    return this.createSuccessResponse(undefined);
  }
}

// 4. MCP Server (index.ts)
// Registrar ferramenta 'delete_message'
```

## Manutenção

### Build
```bash
npm run build  # Gera dist/
```

### Desenvolvimento
```bash
npm run dev    # Executa com tsx (hot reload)
```

### Produção
```bash
npm start      # Executa dist/index.js
```

### Linting
```bash
npm run lint   # Verifica qualidade do código
```

## Documentação Adicional

- **Uso geral**: [README.md](../README.md)
- **Arquitetura detalhada**: [ARCHITECTURE.md](./ARCHITECTURE.md)
- **Exemplos práticos**: [EXAMPLES.md](./EXAMPLES.md)
- **Como contribuir**: [CONTRIBUTING.md](./CONTRIBUTING.md)
- **Histórico**: [CHANGELOG.md](./CHANGELOG.md)

## Recursos Úteis

- [Evolution API Docs](https://doc.evolution-api.com/v2/pt)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [TypeScript Docs](https://www.typescriptlang.org/docs/)

---

**Estrutura mantém:**
- ✅ Separação clara de responsabilidades
- ✅ Baixo acoplamento
- ✅ Alta coesão
- ✅ Fácil navegação
- ✅ Escalabilidade
