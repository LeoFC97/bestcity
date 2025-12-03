// Configurações globais para todos os testes
const path = require('path');

// Configurar variáveis de ambiente para testes
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key-for-testing';
process.env.JWT_EXPIRE = '24h';
process.env.SQLITE_DATABASE = path.join(__dirname, '..', 'server', 'database_test.sqlite');

// Mock para console em testes (opcional - descomente se quiser silenciar logs)
// global.console = {
//   ...console,
//   log: jest.fn(),
//   debug: jest.fn(),
//   info: jest.fn(),
//   warn: jest.fn(),
//   error: jest.fn(),
// };

// Configurações globais para timeouts
jest.setTimeout(10000);

// Configurações para limpeza entre testes
beforeEach(() => {
  // Limpar todos os mocks antes de cada teste
  jest.clearAllMocks();
});

afterAll(async () => {
  // Fechar conexões de banco se necessário
  // Aqui podemos adicionar limpeza global após todos os testes
  
  // Aguardar um pouco para operações assíncronas finalizarem
  await new Promise(resolve => setTimeout(resolve, 100));
});