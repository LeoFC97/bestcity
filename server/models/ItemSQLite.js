const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sqlite');

const Item = sequelize.define('Item', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Name is required'
      },
      len: {
        args: [2, 100],
        msg: 'Name must be between 2 and 100 characters'
      }
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: {
        args: [0],
        msg: 'Price must be a positive number'
      }
    }
  },
  category: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      len: {
        args: [0, 50],
        msg: 'Category must be less than 50 characters'
      }
    }
  },
  stockQuantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: {
        args: [0],
        msg: 'Stock quantity must be zero or positive'
      }
    }
  }
}, {
  tableName: 'items',
  indexes: [
    {
      fields: ['name']
    },
    {
      fields: ['category']
    },
    {
      fields: ['price']
    },
    {
      fields: ['stockQuantity']
    }
  ]
});

// Virtual field para verificar se está em estoque
Item.prototype.isInStock = function() {
  return this.stockQuantity > 0;
};

// Virtual field para status do estoque
Item.prototype.getStockStatus = function() {
  if (this.stockQuantity === 0) return 'out_of_stock';
  if (this.stockQuantity <= 5) return 'low_stock';
  return 'in_stock';
};

module.exports = Item;