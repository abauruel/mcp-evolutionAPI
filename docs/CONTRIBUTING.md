# Guia de Contribuição

Obrigado por considerar contribuir para o MCP Evolution API Server! Este documento fornece diretrizes para contribuições.

## 🏗️ Princípios de Desenvolvimento

Este projeto segue rigorosamente:
- **Clean Architecture**: Separação clara de responsabilidades em camadas
- **Clean Code**: Código legível, manutenível e auto-explicativo
- **SOLID Principles**: Design orientado a objetos de qualidade
- **TypeScript**: Type-safety completo

## 📝 Antes de Contribuir

1. **Familiarize-se com a arquitetura**: Leia [ARCHITECTURE.md](./ARCHITECTURE.md)
2. **Entenda o domínio**: Consulte a [documentação da Evolution API](https://doc.evolution-api.com/v2/pt/get-started/introduction)
3. **Verifique issues existentes**: Evite trabalho duplicado

## 🔄 Processo de Contribuição

### 1. Fork e Clone
```bash
git clone https://github.com/seu-usuario/mcp-evolution-api.git
cd mcp-evolution-api
```

### 2. Crie uma Branch
```bash
git checkout -b feature/minha-nova-feature
# ou
git checkout -b fix/meu-bug-fix
```

### 3. Instale Dependências
```bash
npm install
```

### 4. Configure Ambiente
```bash
cp .env.example .env
# Edite .env com suas credenciais
```

## 📐 Adicionando Novos Recursos

Siga a ordem das camadas da Clean Architecture:

### Passo 1: Domain Layer
Defina entidades e interfaces.

```typescript
// src/domain/repositories/IEvolutionApiRepository.ts
async novaFuncionalidade(param: string): Promise<ApiResponse<Tipo>>;
```

### Passo 2: Application Layer
Crie o Use Case.

```typescript
// src/application/use-cases/NovaFuncionalidadeUseCase.ts
export class NovaFuncionalidadeUseCase {
  constructor(private readonly repository: IEvolutionApiRepository) {}
  
  async execute(input: InputType): Promise<ApiResponse<OutputType>> {
    // 1. Validações
    if (!input.campo) {
      throw new DomainException('Mensagem de erro');
    }
    
    // 2. Lógica de negócio
    
    // 3. Delegação ao repositório
    return await this.repository.novaFuncionalidade(input.campo);
  }
}
```

### Passo 3: Infrastructure Layer
Implemente no repositório.

```typescript
// src/infrastructure/repositories/EvolutionApiRepository.ts
async novaFuncionalidade(param: string): Promise<ApiResponse<Tipo>> {
  try {
    const response = await this.httpClient.post<Tipo>('/endpoint', { param });
    return this.createSuccessResponse(response.data);
  } catch (error: any) {
    this.handleError(error, 'Mensagem de erro');
  }
}
```

### Passo 4: MCP Server
Registre a ferramenta.

```typescript
// src/index.ts
// 1. Instanciar Use Case no constructor
this.novaFuncionalidadeUseCase = new NovaFuncionalidadeUseCase(this.repository);

// 2. Adicionar em ListToolsRequestSchema
{
  name: 'nova_funcionalidade',
  description: 'Descrição clara da funcionalidade',
  inputSchema: {
    type: 'object',
    properties: {
      parametro: {
        type: 'string',
        description: 'Descrição do parâmetro',
      },
    },
    required: ['parametro'],
  },
}

// 3. Adicionar em CallToolRequestSchema
case 'nova_funcionalidade': {
  const { parametro } = request.params.arguments as any;
  const result = await this.novaFuncionalidadeUseCase.execute({ parametro });
  return {
    content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
  };
}
```

## 💻 Padrões de Código

### Nomenclatura

**Classes e Interfaces:**
```typescript
// PascalCase para classes
class SendTextMessageUseCase {}

// "I" prefix para interfaces
interface IEvolutionApiRepository {}

// PascalCase para tipos e enums
enum MessageStatus {}
type ApiResponse<T> = {}
```

**Variáveis e Funções:**
```typescript
// camelCase
const instanceName = 'teste';
function sendMessage() {}

// Use nomes descritivos
const user = getUser(); // ✅
const u = getU(); // ❌
```

**Arquivos:**
```typescript
// PascalCase para classes/interfaces
CreateInstanceUseCase.ts
IEvolutionApiRepository.ts

// kebab-case para utilitários
http-client.ts
```

### Tipagem

**Sempre use tipagem explícita:**
```typescript
// ✅ Bom
function sendMessage(text: string): Promise<Message> {
  // ...
}

// ❌ Evite
function sendMessage(text) {
  // ...
}
```

**Evite `any`, prefira tipos específicos:**
```typescript
// ✅ Bom
interface SendMessageInput {
  instanceName: string;
  number: string;
  text: string;
}

// ❌ Evite
function send(data: any) {}
```

### Estrutura de Use Case

```typescript
export class ExemploUseCase {
  constructor(private readonly repository: IRepository) {}

  async execute(input: InputType): Promise<OutputType> {
    // 1. Validações de entrada
    this.validate(input);
    
    // 2. Lógica de negócio (se necessário)
    const processedData = this.process(input);
    
    // 3. Delegação ao repositório
    return await this.repository.metodo(processedData);
  }

  private validate(input: InputType): void {
    if (!input.campo) {
      throw new DomainException('Mensagem clara');
    }
  }

  private process(input: InputType): ProcessedType {
    // Transformações necessárias
    return processedData;
  }
}
```

### Tratamento de Erros

**Use exceções do domínio:**
```typescript
// domain/exceptions/DomainExceptions.ts
export class MeuErroException extends DomainException {
  constructor(detalhe: string) {
    super(`Mensagem clara: ${detalhe}`);
    this.name = 'MeuErroException';
  }
}
```

**Trate erros na infraestrutura:**
```typescript
try {
  const response = await this.httpClient.get('/endpoint');
  return this.createSuccessResponse(response.data);
} catch (error: any) {
  if (error.response?.status === 404) {
    throw new NotFoundException('Recurso não encontrado');
  }
  this.handleError(error, 'Mensagem de contexto');
}
```

## 🧪 Testes

### Estrutura de Teste
```typescript
describe('SendTextMessageUseCase', () => {
  let useCase: SendTextMessageUseCase;
  let mockRepository: jest.Mocked<IEvolutionApiRepository>;

  beforeEach(() => {
    mockRepository = {
      sendTextMessage: jest.fn(),
    } as any;
    useCase = new SendTextMessageUseCase(mockRepository);
  });

  it('deve enviar mensagem com sucesso', async () => {
    // Arrange
    const input = {
      instanceName: 'teste',
      number: '5511999999999',
      text: 'Olá',
    };
    mockRepository.sendTextMessage.mockResolvedValue({
      success: true,
      data: {} as Message,
    });

    // Act
    const result = await useCase.execute(input);

    // Assert
    expect(result.success).toBe(true);
    expect(mockRepository.sendTextMessage).toHaveBeenCalledWith(
      'teste',
      '5511999999999',
      'Olá'
    );
  });

  it('deve lançar erro com instanceName vazio', async () => {
    // Arrange
    const input = {
      instanceName: '',
      number: '5511999999999',
      text: 'Olá',
    };

    // Act & Assert
    await expect(useCase.execute(input)).rejects.toThrow(
      InvalidInstanceNameException
    );
  });
});
```

## 📦 Commit

### Mensagens de Commit

Siga o padrão [Conventional Commits](https://www.conventionalcommits.org/):

```
<tipo>(<escopo>): <descrição>

[corpo opcional]

[rodapé opcional]
```

**Tipos:**
- `feat`: Nova funcionalidade
- `fix`: Correção de bug
- `docs`: Alterações na documentação
- `style`: Formatação, ponto e vírgula, etc
- `refactor`: Refatoração de código
- `test`: Adição ou correção de testes
- `chore`: Tarefas de manutenção

**Exemplos:**
```bash
feat(use-case): adicionar DeleteMessageUseCase
fix(repository): corrigir endpoint de envio de mídia
docs(readme): atualizar seção de instalação
refactor(http-client): melhorar tratamento de erros
test(use-case): adicionar testes para SendTextMessage
```

## 🔍 Revisão de Código

### Checklist antes de abrir PR

- [ ] Código segue os padrões do projeto
- [ ] Todas as camadas foram atualizadas corretamente
- [ ] Tipagem TypeScript está completa
- [ ] Não há `any` desnecessários
- [ ] Tratamento de erros está implementado
- [ ] Código está documentado (JSDoc quando necessário)
- [ ] Testes foram adicionados/atualizados
- [ ] README foi atualizado (se necessário)
- [ ] Build passa sem erros (`npm run build`)
- [ ] Lint passa sem erros (`npm run lint`)

### Abrindo Pull Request

1. **Título claro**: `feat: Adicionar funcionalidade X`
2. **Descrição completa**:
   ```markdown
   ## O que foi feito
   - Descrição das mudanças
   
   ## Por que
   - Justificativa
   
   ## Como testar
   - Passos para testar
   
   ## Checklist
   - [x] Testes adicionados
   - [x] Documentação atualizada
   ```

## 📚 Recursos Úteis

- [Clean Architecture - Uncle Bob](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [SOLID Principles](https://en.wikipedia.org/wiki/SOLID)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [Evolution API Docs](https://doc.evolution-api.com/v2/pt/get-started/introduction)
- [Model Context Protocol](https://modelcontextprotocol.io/)

## ❓ Dúvidas

Abra uma issue com a tag `question` ou entre em contato.

## 📄 Licença

Ao contribuir, você concorda que suas contribuições serão licenciadas sob a mesma licença do projeto (MIT).

---

**Obrigado por contribuir! 🎉**
