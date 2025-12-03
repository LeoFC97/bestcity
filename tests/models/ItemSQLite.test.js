const { sequelize } = require('../../server/config/sqlite');
const Item = require('../../server/models/ItemSQLite');

describe('ItemSQLite Model', () => {
  // Test database setup and cleanup
  beforeAll(async () => {
    // Connect to test database
    await sequelize.authenticate();
    await sequelize.sync({ force: true }); // Recreate tables for tests
  });

  beforeEach(async () => {
    // Clear data between tests
    await Item.destroy({ where: {}, truncate: true });
  });

  afterAll(async () => {
    // Close connection after all tests
    await sequelize.close();
  });

  describe('Item Creation', () => {
    test('should create valid item with minimal data', async () => {
      const itemData = {
        name: 'Test Product',
        price: 99.99
      };

      const item = await Item.create(itemData);

      expect(item.id).toBeDefined();
      expect(item.name).toBe('Test Product');
      expect(parseFloat(item.price)).toBe(99.99);
      expect(item.stockQuantity).toBe(0); // Default value
      expect(item.createdAt).toBeDefined();
      expect(item.updatedAt).toBeDefined();
    });

    test('should create item with all fields filled', async () => {
      const itemData = {
        name: 'Gaming Notebook',
        description: 'High performance gaming notebook',
        price: 2999.99,
        category: 'Electronics',
        stockQuantity: 15
      };

      const item = await Item.create(itemData);

      expect(item.name).toBe('Gaming Notebook');
      expect(item.description).toBe('High performance gaming notebook');
      expect(parseFloat(item.price)).toBe(2999.99);
      expect(item.category).toBe('Electronics');
      expect(item.stockQuantity).toBe(15);
    });
  });

  describe('Validations', () => {
    test('should fail when creating item without name', async () => {
      const itemData = {
        price: 50.00
      };

      await expect(Item.create(itemData)).rejects.toThrow();
    });

    test('should fail when creating item without price', async () => {
      const itemData = {
        name: 'Product without price'
      };

      await expect(Item.create(itemData)).rejects.toThrow();
    });

    test('should fail with name too short (less than 2 characters)', async () => {
      const itemData = {
        name: 'A',
        price: 10.00
      };

      await expect(Item.create(itemData)).rejects.toThrow(/Name must be between 2 and 100 characters/);
    });

    test('should fail with name too long (more than 100 characters)', async () => {
      const itemData = {
        name: 'A'.repeat(101),
        price: 10.00
      };

      await expect(Item.create(itemData)).rejects.toThrow(/Name must be between 2 and 100 characters/);
    });

    test('should fail with negative price', async () => {
      const itemData = {
        name: 'Product with negative price',
        price: -10.00
      };

      await expect(Item.create(itemData)).rejects.toThrow(/Price must be a positive number/);
    });

    test('should fail with negative stockQuantity', async () => {
      const itemData = {
        name: 'Product with negative stock',
        price: 10.00,
        stockQuantity: -5
      };

      await expect(Item.create(itemData)).rejects.toThrow(/Stock quantity must be zero or positive/);
    });

    test('should fail with category too long', async () => {
      const itemData = {
        name: 'Test product',
        price: 10.00,
        category: 'A'.repeat(51)
      };

      await expect(Item.create(itemData)).rejects.toThrow(/Category must be less than 50 characters/);
    });
  });

  describe('Virtual Methods', () => {
    test('isInStock() should return true when stockQuantity > 0', async () => {
      const item = await Item.create({
        name: 'Product in stock',
        price: 50.00,
        stockQuantity: 10
      });

      expect(item.isInStock()).toBe(true);
    });

    test('isInStock() should return false when stockQuantity = 0', async () => {
      const item = await Item.create({
        name: 'Product out of stock',
        price: 50.00,
        stockQuantity: 0
      });

      expect(item.isInStock()).toBe(false);
    });

    test('getStockStatus() should return "out_of_stock" when quantity = 0', async () => {
      const item = await Item.create({
        name: 'Out of stock product',
        price: 30.00,
        stockQuantity: 0
      });

      expect(item.getStockStatus()).toBe('out_of_stock');
    });

    test('getStockStatus() should return "low_stock" when quantity <= 5', async () => {
      const item1 = await Item.create({
        name: 'Low stock product 1',
        price: 30.00,
        stockQuantity: 1
      });

      const item2 = await Item.create({
        name: 'Low stock product 2',
        price: 30.00,
        stockQuantity: 5
      });

      expect(item1.getStockStatus()).toBe('low_stock');
      expect(item2.getStockStatus()).toBe('low_stock');
    });

    test('getStockStatus() should return "in_stock" when quantity > 5', async () => {
      const item = await Item.create({
        name: 'Well stocked product',
        price: 30.00,
        stockQuantity: 20
      });

      expect(item.getStockStatus()).toBe('in_stock');
    });
  });

  describe('CRUD Operations', () => {
    test('should find item by ID', async () => {
      const createdItem = await Item.create({
        name: 'Find by ID',
        price: 25.00,
        stockQuantity: 5
      });

      const foundItem = await Item.findByPk(createdItem.id);

      expect(foundItem).not.toBeNull();
      expect(foundItem.name).toBe('Find by ID');
      expect(foundItem.id).toBe(createdItem.id);
    });

    test('should update existing item', async () => {
      const item = await Item.create({
        name: 'Original Product',
        price: 100.00,
        stockQuantity: 10
      });

      await item.update({
        name: 'Updated Product',
        price: 150.00,
        stockQuantity: 15
      });

      expect(item.name).toBe('Updated Product');
      expect(parseFloat(item.price)).toBe(150);
      expect(item.stockQuantity).toBe(15);
    });

    test('should delete existing item', async () => {
      const item = await Item.create({
        name: 'Product to delete',
        price: 75.00
      });

      await item.destroy();

      const deletedItem = await Item.findByPk(item.id);
      expect(deletedItem).toBeNull();
    });

    test('should find items by category', async () => {
      await Item.bulkCreate([
        { name: 'Product A', price: 10.00, category: 'Electronics' },
        { name: 'Product B', price: 20.00, category: 'Books' },
        { name: 'Product C', price: 30.00, category: 'Electronics' }
      ]);

      const electronicsItems = await Item.findAll({
        where: { category: 'Electronics' }
      });

      expect(electronicsItems).toHaveLength(2);
      expect(electronicsItems[0].category).toBe('Electronics');
      expect(electronicsItems[1].category).toBe('Electronics');
    });
  });

  describe('Edge Cases', () => {
    test('should allow null description', async () => {
      const item = await Item.create({
        name: 'Product without description',
        price: 40.00,
        description: null
      });

      expect(item.description).toBeNull();
    });

    test('should allow null category', async () => {
      const item = await Item.create({
        name: 'Product without category',
        price: 40.00,
        category: null
      });

      expect(item.category).toBeNull();
    });

    test('should accept price with two decimal places', async () => {
      const item = await Item.create({
        name: 'Decimal price product',
        price: 99.99
      });

      expect(parseFloat(item.price)).toBe(99.99);
    });
  });
});