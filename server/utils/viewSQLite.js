const { Sequelize, DataTypes, Op } = require('sequelize');
const path = require('path');

// Inicializar SQLite
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../database/bestcity.sqlite'),
  logging: false // Silenciar logs do Sequelize
});

// Definir modelos (cópia dos modelos principais)
const UserSQLite = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  avatar: {
    type: DataTypes.JSON,
    allowNull: true
  },
  role: {
    type: DataTypes.ENUM('user', 'admin'),
    defaultValue: 'user'
  }
});

const ItemSQLite = sequelize.define('Item', {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  category: {
    type: DataTypes.STRING,
    allowNull: true
  },
  stockQuantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  }
});

// Função para visualizar dados
async function viewDatabase() {
  try {
    // Conectar ao banco
    await sequelize.authenticate();
    console.log('✅ Conectado ao SQLite com sucesso!\n');

    // Listar todas as tabelas
    console.log('📋 TABELAS DISPONÍVEIS:');
    const tables = await sequelize.getQueryInterface().showAllTables();
    tables.forEach(table => console.log(`   - ${table}`));
    console.log('');

    // Contar registros
    console.log('📊 CONTAGEM DE REGISTROS:');
    const userCount = await UserSQLite.count();
    const itemCount = await ItemSQLite.count();
    console.log(`   - Usuários: ${userCount}`);
    console.log(`   - Items: ${itemCount}\n`);

    // Mostrar usuários
    if (userCount > 0) {
      console.log('👥 USUÁRIOS:');
      const users = await UserSQLite.findAll({
        attributes: ['id', 'name', 'email', 'role', 'createdAt']
      });
      
      users.forEach((user, index) => {
        console.log(`   ${index + 1}. ${user.name}`);
        console.log(`      Email: ${user.email}`);
        console.log(`      Role: ${user.role}`);
        console.log(`      ID: ${user.id}`);
        console.log(`      Criado: ${user.createdAt}`);
        console.log('');
      });
    }

    // Mostrar items
    if (itemCount > 0) {
      console.log('📦 ITEMS:');
      const items = await ItemSQLite.findAll({
        attributes: ['id', 'name', 'description', 'price', 'category', 'stockQuantity', 'createdAt']
      });
      
      items.forEach((item, index) => {
        console.log(`   ${index + 1}. ${item.name}`);
        console.log(`      Descrição: ${item.description || 'N/A'}`);
        console.log(`      Preço: R$ ${item.price}`);
        console.log(`      Categoria: ${item.category || 'N/A'}`);
        console.log(`      Estoque: ${item.stockQuantity} unidades`);
        console.log(`      Status: ${item.stockQuantity > 0 ? 'Disponível' : 'Esgotado'}`);
        console.log(`      ID: ${item.id}`);
        console.log(`      Criado: ${item.createdAt}`);
        console.log('');
      });
    }

    // Estatísticas adicionais
    console.log('📈 ESTATÍSTICAS:');
    console.log(`   - Total de registros: ${userCount + itemCount}`);
    console.log(`   - Usuários admin: ${await UserSQLite.count({ where: { role: 'admin' } })}`);
    console.log(`   - Items disponíveis: ${await ItemSQLite.count({ where: { stockQuantity: { [Op.gt]: 0 } } })}`);
    console.log(`   - Items esgotados: ${await ItemSQLite.count({ where: { stockQuantity: 0 } })}`);

  } catch (error) {
    console.error('❌ Erro ao conectar com SQLite:', error.message);
  } finally {
    await sequelize.close();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  viewDatabase();
}

module.exports = { viewDatabase, UserSQLite, ItemSQLite };