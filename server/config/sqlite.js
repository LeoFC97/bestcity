const { Sequelize } = require('sequelize');
const path = require('path');
const logger = require('./logger');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../database/bestcity.sqlite'),
  logging: (msg) => logger.debug('SQLite: ' + msg),
  define: {
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  },
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

const connectDatabase = async () => {
  try {
    await sequelize.authenticate();
    logger.info('SQLite database connection established successfully');
    
    await sequelize.sync({ alter: false });
    logger.info('Database synchronized successfully');
    
  } catch (error) {
    logger.error('Unable to connect to SQLite database:', error);
    throw error;
  }
};

module.exports = { sequelize, connectDatabase };