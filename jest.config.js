module.exports = {
  // Ambiente de execução dos testes
  testEnvironment: 'node',
  
  // Diretório dos testes
  testMatch: [
    '**/tests/**/*.test.js',
    '**/tests/**/*.spec.js',
    '**/__tests__/**/*.js'
  ],
  
  // Arquivos a serem ignorados
  testPathIgnorePatterns: [
    '/node_modules/',
    '/build/',
    '/dist/',
    '/public/'
  ],
  
  // Ignorar transformação de certas dependências
  transformIgnorePatterns: [
    'node_modules/(?!(uuid)/)'
  ],
  
  // Configuração de cobertura de código
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  
  // Arquivos incluídos na análise de cobertura
  collectCoverageFrom: [
    'server/**/*.js',
    '!server/data/**',
    '!server/public/**',
    '!server/node_modules/**',
    '!server/coverage/**'
  ],
  
  // Setup para testes
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  
  // Timeout para testes (em ms)
  testTimeout: 10000,
  
  // Configuração para módulos
  moduleFileExtensions: ['js', 'json'],
  
  // Transformação de arquivos
  transform: {
    '^.+\\.js$': ['babel-jest', {
      presets: [['@babel/preset-env', { targets: { node: 'current' } }]]
    }]
  },
  
  // Variáveis de ambiente para testes
  testEnvironmentOptions: {
    NODE_ENV: 'test'
  },
  
  // Limpar mocks entre testes
  clearMocks: true,
  restoreMocks: true
};