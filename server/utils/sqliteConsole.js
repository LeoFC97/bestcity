const { Sequelize } = require('sequelize');
const path = require('path');
const readline = require('readline');

// Inicializar SQLite
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../database/bestcity.sqlite'),
  logging: console.log // Mostrar SQL executado
});

// Interface de linha de comando
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function sqliteConsole() {
  try {
    await sequelize.authenticate();
    console.log('✅ SQLite Console iniciado!');
    console.log('📁 Banco: bestcity.sqlite');
    console.log('💡 Comandos úteis:');
    console.log('   - SELECT * FROM users;');
    console.log('   - SELECT * FROM items;');
    console.log('   - .tables (listar tabelas)');
    console.log('   - .schema (ver estrutura)');
    console.log('   - .quit (sair)\n');

    function askQuery() {
      rl.question('SQLite> ', async (query) => {
        if (query.toLowerCase() === '.quit' || query.toLowerCase() === 'exit') {
          console.log('👋 Saindo do SQLite Console...');
          rl.close();
          await sequelize.close();
          return;
        }

        if (query.toLowerCase() === '.tables') {
          try {
            const tables = await sequelize.getQueryInterface().showAllTables();
            console.log('📋 Tabelas:', tables.join(', '));
          } catch (error) {
            console.error('❌ Erro:', error.message);
          }
          askQuery();
          return;
        }

        if (query.toLowerCase() === '.schema') {
          try {
            console.log('📊 Estrutura das tabelas:');
            const tables = await sequelize.getQueryInterface().showAllTables();
            
            for (const table of tables) {
              const columns = await sequelize.getQueryInterface().describeTable(table);
              console.log(`\n🏗️  ${table.toUpperCase()}:`);
              Object.entries(columns).forEach(([columnName, columnInfo]) => {
                console.log(`   ${columnName}: ${columnInfo.type}${columnInfo.primaryKey ? ' PRIMARY KEY' : ''}${columnInfo.allowNull ? '' : ' NOT NULL'}`);
              });
            }
          } catch (error) {
            console.error('❌ Erro:', error.message);
          }
          askQuery();
          return;
        }

        if (query.trim() === '') {
          askQuery();
          return;
        }

        try {
          const [results] = await sequelize.query(query);
          
          if (Array.isArray(results) && results.length > 0) {
            console.log('📋 Resultados:');
            console.table(results);
            console.log(`✅ ${results.length} registro(s) encontrado(s)`);
          } else if (Array.isArray(results)) {
            console.log('📭 Nenhum resultado encontrado');
          } else {
            console.log('✅ Comando executado com sucesso');
          }
        } catch (error) {
          console.error('❌ Erro SQL:', error.message);
        }

        askQuery();
      });
    }

    askQuery();
  } catch (error) {
    console.error('❌ Erro ao conectar:', error.message);
    rl.close();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  sqliteConsole();
}

module.exports = { sqliteConsole };