# Arquitetura do Projeto

## Visão Geral

Este projeto segue os princípios de **Clean Architecture** (Arquitetura Limpa) proposta por Robert C. Martin (Uncle Bob), garantindo separação de responsabilidades, independência de frameworks e alta testabilidade.

## Camadas da Arquitetura

### 1. Domain (Domínio) 🎯

A camada mais interna, contém as **regras de negócio essenciais** da aplicação.

**Responsabilidades:**
- Definir entidades do domínio
- Definir interfaces de repositórios (contratos)
- Definir exceções específicas do domínio
- Não conhece outras camadas

**Componentes:**
```
domain/
├── entities/          # Modelos de dados do negócio
│   └── Instance.ts   # Instância, Mensagem, Contato, etc.
├── repositories/      # Interfaces (contratos)
│   └── IEvolutionApiRepository.ts
└── exceptions/        # Exceções do domínio
    └── DomainExceptions.ts
```

**Princípios:**
- ✅ Não depende de nenhuma camada externa
- ✅ Contém apenas lógica de negócio pura
- ✅ Não conhece detalhes de implementação

### 2. Application (Aplicação) 🔄

Camada de **casos de uso**, orquestra o fluxo de dados.

**Responsabilidades:**
- Implementar casos de uso (Use Cases)
- Validar dados de entrada
- Orquestrar chamadas ao domínio
- Aplicar regras de negócio da aplicação

**Componentes:**
```
application/
└── use-cases/
    ├── CreateInstanceUseCase.ts
    ├── SendTextMessageUseCase.ts
    └── ...
```

**Princípios:**
- ✅ Depende apenas do Domain
- ✅ Não conhece detalhes de infraestrutura
- ✅ Fácil de testar (mock dos repositórios)

**Exemplo de Use Case:**
```typescript
export class SendTextMessageUseCase {
  constructor(private readonly repository: IEvolutionApiRepository) {}

  async execute(input: SendMessageInput): Promise<ApiResponse<Message>> {
    // 1. Validações
    if (!input.instanceName) {
      throw new InvalidInstanceNameException(input.instanceName);
    }

    // 2. Execução (delegação ao repositório)
    return await this.repository.sendTextMessage(
      input.instanceName,
      input.number,
      input.text
    );
  }
}
```

### 3. Infrastructure (Infraestrutura) 🔌

Camada mais externa, lida com **detalhes técnicos** e comunicação externa.

**Responsabilidades:**
- Implementar repositórios (comunicação com APIs)
- Gerenciar HTTP Client
- Lidar com persistência de dados
- Integrar com serviços externos

**Componentes:**
```
infrastructure/
├── http/
│   └── HttpClient.ts           # Cliente HTTP genérico
└── repositories/
    └── EvolutionApiRepository.ts # Implementação concreta
```

**Princípios:**
- ✅ Implementa as interfaces do Domain
- ✅ Conhece detalhes técnicos (HTTP, APIs)
- ✅ Pode ser facilmente substituída

**Exemplo de Repositório:**
```typescript
export class EvolutionApiRepository implements IEvolutionApiRepository {
  constructor(private readonly httpClient: HttpClient) {}

  async sendTextMessage(
    instanceName: string,
    number: string,
    text: string
  ): Promise<ApiResponse<Message>> {
    try {
      const response = await this.httpClient.post<Message>(
        `/message/sendText/${instanceName}`,
        { number, text }
      );
      return this.createSuccessResponse(response.data);
    } catch (error) {
      this.handleError(error, 'Erro ao enviar mensagem');
    }
  }
}
```

### 4. Shared (Compartilhado) 📦

Código compartilhado entre camadas.

**Componentes:**
```
shared/
└── config/
    └── env.ts  # Configurações e variáveis de ambiente
```

## Fluxo de Dados

```
┌─────────────────────────────────────────────────────────┐
│                    MCP Server (index.ts)                │
│                  (Ponto de entrada)                     │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│              Application Layer (Use Cases)              │
│              ┌───────────────────────────┐              │
│              │ SendTextMessageUseCase    │              │
│              │ - Validações              │              │
│              │ - Lógica de aplicação     │              │
│              └───────────┬───────────────┘              │
└────────────────────────┬─┴─────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│            Domain Layer (Interfaces/Entities)           │
│              ┌───────────────────────────┐              │
│              │ IEvolutionApiRepository   │              │
│              │ (Interface/Contrato)      │              │
│              └───────────┬───────────────┘              │
└────────────────────────┬─┴─────────────────────────────┘
                         │ (implementa)
                         ▼
┌─────────────────────────────────────────────────────────┐
│          Infrastructure Layer (Implementação)           │
│              ┌───────────────────────────┐              │
│              │ EvolutionApiRepository    │              │
│              │ - HTTP Client             │              │
│              │ - Chamadas API            │              │
│              └───────────┬───────────────┘              │
└────────────────────────────┬────────────────────────────┘
                             │
                             ▼
                    ┌────────────────┐
                    │ Evolution API  │
                    │  (Externa)     │
                    └────────────────┘
```

## Benefícios da Arquitetura

### 1. Independência de Frameworks
- A lógica de negócio não depende de bibliotecas externas
- Fácil migração de frameworks (ex: trocar Axios por Fetch)

### 2. Testabilidade
```typescript
// Fácil criar mocks dos repositórios
const mockRepository: IEvolutionApiRepository = {
  sendTextMessage: jest.fn(),
  // ...
};

const useCase = new SendTextMessageUseCase(mockRepository);
```

### 3. Manutenibilidade
- Mudanças em uma camada não afetam outras
- Código organizado e fácil de navegar

### 4. Escalabilidade
- Fácil adicionar novos recursos
- Cada camada pode evoluir independentemente

### 5. Reusabilidade
- Use Cases podem ser reutilizados em diferentes contextos
- Infrastructure pode ser compartilhada

## Princípios SOLID Aplicados

### S - Single Responsibility Principle
Cada classe tem uma única responsabilidade:
- Use Cases: uma operação específica
- Repository: comunicação com a API
- HttpClient: gerenciar requisições HTTP

### O - Open/Closed Principle
Aberto para extensão, fechado para modificação:
- Adicionar novos Use Cases sem modificar existentes
- Implementar novos repositórios sem alterar interfaces

### L - Liskov Substitution Principle
Substituir implementações sem quebrar o código:
- Qualquer implementação de `IEvolutionApiRepository` funciona

### I - Interface Segregation Principle
Interfaces específicas e coesas:
- `IEvolutionApiRepository` define apenas métodos necessários

### D - Dependency Inversion Principle
Depender de abstrações, não de implementações:
- Use Cases dependem de `IEvolutionApiRepository` (interface)
- Não conhecem `EvolutionApiRepository` (implementação)

## Como Adicionar Novos Recursos

### Passo 1: Domain
```typescript
// domain/repositories/IEvolutionApiRepository.ts
async deleteMessage(instanceName: string, messageId: string): Promise<ApiResponse<void>>;
```

### Passo 2: Application
```typescript
// application/use-cases/DeleteMessageUseCase.ts
export class DeleteMessageUseCase {
  constructor(private readonly repository: IEvolutionApiRepository) {}
  
  async execute(instanceName: string, messageId: string) {
    // validações...
    return await this.repository.deleteMessage(instanceName, messageId);
  }
}
```

### Passo 3: Infrastructure
```typescript
// infrastructure/repositories/EvolutionApiRepository.ts
async deleteMessage(instanceName: string, messageId: string): Promise<ApiResponse<void>> {
  await this.httpClient.delete(`/message/delete/${instanceName}/${messageId}`);
  return this.createSuccessResponse(undefined);
}
```

### Passo 4: MCP Server
```typescript
// index.ts
private deleteMessageUseCase: DeleteMessageUseCase;

// Registrar ferramenta...
```

## Conclusão

Esta arquitetura garante:
- ✅ Código limpo e organizado
- ✅ Fácil manutenção e evolução
- ✅ Alta testabilidade
- ✅ Baixo acoplamento
- ✅ Alta coesão
- ✅ Independência de tecnologias externas

Seguindo estes princípios, o código permanece sustentável e escalável ao longo do tempo.
