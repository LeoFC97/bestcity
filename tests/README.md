# Testes Unitários - BestCity Backend

## 📋 Visão Geral

Este documento descreve a estrutura e configuração dos testes unitários implementados no backend da aplicação BestCity.

## 🛠️ Tecnologias Utilizadas

- **Jest**: Framework de testes
- **Supertest**: Testes de API HTTP
- **Babel**: Transpilação para testes
- **SQLite**: Banco de dados de teste isolado

## 📁 Estrutura dos Testes

```
tests/
├── setup.js                    # Configurações globais
├── controllers/
│   └── itemSQLiteController.test.js  # Testes dos controladores
├── models/
│   └── ItemSQLite.test.js           # Testes dos modelos
└── utils/
    ├── errorHandler.test.js         # Testes de erro
    └── jwtToken.test.js            # Testes de JWT
```

## ⚙️ Configuração

### Jest Config (`jest.config.js`)
- Ambiente: Node.js
- Cobertura de código habilitada
- Timeout: 10 segundos
- Setup automático em `tests/setup.js`

### Scripts NPM Disponíveis

```bash
# Executar todos os testes
npm test

# Executar testes em modo watch (re-executa quando arquivos mudam)
npm run test:watch

# Executar testes com relatório de cobertura
npm run test:coverage

# Executar testes com saída verbose
npm run test:verbose
```

## 🧪 Suites de Teste

### 1. **Utilitários (Utils)**

#### `errorHandler.test.js`
- ✅ Criação da classe ErrorHandler
- ✅ Validação de propriedades (message, statusCode, requestId)
- ✅ Captura de stack trace
- ✅ Cenários de erro comuns (404, 400, 500, 401)

#### `jwtToken.test.js`
- ✅ Função sendToken com diferentes status codes
- ✅ Configuração de cookies HTTP-only
- ✅ Cálculo de expiração de cookies
- ✅ Formato de resposta JSON
- ✅ Integração com mock de usuários

### 2. **Modelos (Models)**

#### `ItemSQLite.test.js`
- ✅ **Criação**: Items válidos com dados mínimos e completos
- ✅ **Validações**: 
  - Nome obrigatório (2-100 caracteres)
  - Preço obrigatório e positivo
  - StockQuantity não-negativo
  - Categoria opcional (max 50 caracteres)
- ✅ **Métodos Virtuais**:
  - `isInStock()`: true quando stockQuantity > 0
  - `getStockStatus()`: 'out_of_stock', 'low_stock', 'in_stock'
- ✅ **CRUD**: Criar, buscar, atualizar, deletar
- ✅ **Consultas**: Filtrar por categoria, buscar por campos

### 3. **Controladores (Controllers)**

#### `itemSQLiteController.test.js`
- ✅ **GET /api/items**:
  - Lista todos os itens com paginação
  - Filtros: categoria, nome, inStock, faixa de preço
  - Resposta com metadados de paginação
- ✅ **POST /api/items**:
  - Criação com validação completa
  - Dados mínimos vs completos
  - Tratamento de erros de validação
- ✅ **GET /api/items/:id**:
  - Busca por ID válido
  - Erro 404 para ID inexistente
- ✅ **PUT /api/items/:id**:
  - Atualização completa e parcial
  - Validação de dados
  - Erro para ID inexistente
- ✅ **DELETE /api/items/:id**:
  - Deleção bem-sucedida
  - Verificação de remoção do banco
  - Erro 404 para ID inexistente
- ✅ **Cenários de Erro**:
  - IDs malformados
  - Tipos de dados inválidos
  - Validação de filtros

## 🎯 Cobertura de Testes

Os testes cobrem:
- ✅ Modelos e validações do Sequelize
- ✅ Controladores de API RESTful
- ✅ Utilitários de erro e autenticação
- ✅ Cenários de sucesso e falha
- ✅ Validações de entrada
- ✅ Respostas HTTP corretas

## 🚀 Como Executar

### Executar Testes Básicos
```bash
npm test
```

### Executar com Cobertura
```bash
npm run test:coverage
```

### Modo Desenvolvimento (Watch)
```bash
npm run test:watch
```

## 📊 Relatório de Cobertura

Após executar `npm run test:coverage`, um relatório HTML será gerado em:
```
coverage/
├── lcov-report/
│   └── index.html    # Relatório visual
└── lcov.info         # Dados para ferramentas CI/CD
```

## 🔧 Configurações de Ambiente

### Variáveis de Ambiente para Testes
```javascript
NODE_ENV=test
JWT_SECRET=test-jwt-secret-key-for-testing
JWT_EXPIRE=24h
SQLITE_DATABASE=server/database_test.sqlite
```

### Banco de Dados Isolado
- Cada suite de teste usa banco SQLite separado
- Tabelas recriadas a cada execução (`force: true`)
- Limpeza automática entre testes

## 🧹 Limpeza e Setup

### Setup Global (`tests/setup.js`)
- Configuração de variáveis de ambiente
- Timeout global (10s)
- Limpeza de mocks entre testes
- Silenciamento de logs (opcional)

### Setup por Suite
```javascript
beforeAll(async () => {
  await sequelize.authenticate();
  await sequelize.sync({ force: true });
});

beforeEach(async () => {
  await Item.destroy({ where: {}, truncate: true });
});

afterAll(async () => {
  await sequelize.close();
});
```

## 🎨 Boas Práticas Implementadas

1. **Isolamento**: Cada teste é independente
2. **Limpeza**: Dados limpos entre testes
3. **Mocks**: Objetos mockados apropriadamente
4. **Assertions**: Verificações específicas e detalhadas
5. **Cobertura**: Cenários de sucesso E falha
6. **Performance**: Timeouts configurados
7. **Documentação**: Descrições claras dos testes

## 🔄 Integração Contínua

Para CI/CD, use:
```bash
# Executar testes sem interação
npm test -- --watchAll=false

# Gerar cobertura para análise
npm run test:coverage -- --watchAll=false
```

## 📝 Próximos Passos

- [ ] Testes de integração com APIs externas
- [ ] Testes de autenticação e autorização
- [ ] Testes de middleware customizados
- [ ] Testes de performance
- [ ] Testes E2E com Cypress/Playwright

---

**Mantido por**: Equipe BestCity  
**Última atualização**: Dezembro 2025