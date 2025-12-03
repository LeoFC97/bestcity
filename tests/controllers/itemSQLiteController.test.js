const request = require('supertest');
const app = require('../../server/app');
const { sequelize } = require('../../server/config/sqlite');
const Item = require('../../server/models/ItemSQLite');

describe('ItemSQLite Controller', () => {
  // Test database setup and cleanup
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

  describe('GET /api/items', () => {
    beforeEach(async () => {
      // Create some test items
      await Item.bulkCreate([
        {
          name: 'Dell Notebook',
          description: 'Work notebook',
          price: 2500.00,
          category: 'Electronics',
          stockQuantity: 10
        },
        {
          name: 'Logitech Mouse',
          description: 'Wireless mouse',
          price: 150.00,
          category: 'Electronics',
          stockQuantity: 5
        },
        {
          name: 'JavaScript Book',
          description: 'Programming book',
          price: 80.00,
          category: 'Books',
          stockQuantity: 0
        }
      ]);
    });

    test('should return list of all items', async () => {
      const response = await request(app)
        .get('/api/items')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(3);
      expect(response.body.pagination).toBeDefined();
      expect(response.body.pagination.totalItems).toBe(3);
    });

    test('should return items with pagination', async () => {
      const response = await request(app)
        .get('/api/items?page=1&limit=2')
        .expect(200);

      expect(response.body.data).toHaveLength(2);
      expect(response.body.pagination.currentPage).toBe(1);
      expect(response.body.pagination.totalPages).toBe(2);
    });

    test('should filter items by category', async () => {
      const response = await request(app)
        .get('/api/items?category=Electronics')
        .expect(200);

      expect(response.body.data).toHaveLength(2);
      response.body.data.forEach(item => {
        expect(item.category).toBe('Electronics');
      });
    });

    test('should filter items by name', async () => {
      const response = await request(app)
        .get('/api/items?name=Notebook')
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].name).toContain('Notebook');
    });

    test('should filter items in stock', async () => {
      const response = await request(app)
        .get('/api/items?inStock=true')
        .expect(200);

      expect(response.body.data).toHaveLength(2);
      response.body.data.forEach(item => {
        expect(item.stockQuantity).toBeGreaterThan(0);
      });
    });

    test('should filter items out of stock', async () => {
      const response = await request(app)
        .get('/api/items?inStock=false')
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].stockQuantity).toBe(0);
    });

    test('should filter by price range', async () => {
      const response = await request(app)
        .get('/api/items?minPrice=100&maxPrice=200')
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(parseFloat(response.body.data[0].price)).toBeGreaterThanOrEqual(100);
      expect(parseFloat(response.body.data[0].price)).toBeLessThanOrEqual(200);
    });
  });

  describe('POST /api/items', () => {
    test('should create new valid item', async () => {
      const newItem = {
        name: 'Mechanical Keyboard',
        description: 'Gaming keyboard',
        price: 300.00,
        category: 'Electronics',
        stockQuantity: 15
      };

      const response = await request(app)
        .post('/api/items')
        .send(newItem)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(newItem.name);
      expect(parseFloat(response.body.data.price)).toBe(newItem.price);
      expect(response.body.data.stockQuantity).toBe(newItem.stockQuantity);
      expect(response.body.data.id).toBeDefined();
    });

    test('should create item with minimal data', async () => {
      const newItem = {
        name: 'Simple Product',
        price: 50.00
      };

      const response = await request(app)
        .post('/api/items')
        .send(newItem)
        .expect(201);

      expect(response.body.data.name).toBe(newItem.name);
      expect(response.body.data.stockQuantity).toBe(0); // Default value
    });

    test('should fail when creating item without name', async () => {
      const invalidItem = {
        price: 100.00
      };

      const response = await request(app)
        .post('/api/items')
        .send(invalidItem)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error || response.body.message).toBeTruthy();
    });

    test('should fail when creating item without price', async () => {
      const invalidItem = {
        name: 'Product without price'
      };

      const response = await request(app)
        .post('/api/items')
        .send(invalidItem)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    test('should fail with negative price', async () => {
      const invalidItem = {
        name: 'Product negative price',
        price: -50.00
      };

      const response = await request(app)
        .post('/api/items')
        .send(invalidItem)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    test('should fail with negative stockQuantity', async () => {
      const invalidItem = {
        name: 'Produto estoque negativo',
        price: 100.00,
        stockQuantity: -5
      };

      const response = await request(app)
        .post('/api/items')
        .send(invalidItem)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/items/:id', () => {
    let testItem;

    beforeEach(async () => {
      testItem = await Item.create({
        name: 'Test Product ID',
        price: 99.99,
        description: 'Test product description',
        category: 'Test',
        stockQuantity: 8
      });
    });

    test('should return item by valid ID', async () => {
      const response = await request(app)
        .get(`/api/items/${testItem.id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(testItem.id);
      expect(response.body.data.name).toBe(testItem.name);
    });

    test('should return 404 for non-existent ID', async () => {
      const fakeId = '550e8400-e29b-41d4-a716-446655440000';
      
      const response = await request(app)
        .get(`/api/items/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error || response.body.message).toBeTruthy();
    });
  });

  describe('PUT /api/items/:id', () => {
    let testItem;

    beforeEach(async () => {
      testItem = await Item.create({
        name: 'Original Product',
        price: 150.00,
        description: 'Original description',
        category: 'Original',
        stockQuantity: 12
      });
    });

    test('should update existing item', async () => {
      const updateData = {
        name: 'Updated Product',
        price: 200.00,
        stockQuantity: 20
      };

      const response = await request(app)
        .put(`/api/items/${testItem.id}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(updateData.name);
      expect(parseFloat(response.body.data.price)).toBe(updateData.price);
      expect(response.body.data.stockQuantity).toBe(updateData.stockQuantity);
    });

    test('should update only provided fields', async () => {
      const updateData = {
        stockQuantity: 25
      };

      const response = await request(app)
        .put(`/api/items/${testItem.id}`)
        .send(updateData)
        .expect(200);

      expect(response.body.data.name).toBe(testItem.name); // Not changed
      expect(response.body.data.stockQuantity).toBe(25); // Changed
    });

    test('should fail when updating with invalid data', async () => {
      const invalidData = {
        price: -100.00
      };

      const response = await request(app)
        .put(`/api/items/${testItem.id}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    test('should return 404 for non-existent ID', async () => {
      const fakeId = '550e8400-e29b-41d4-a716-446655440000';
      
      const response = await request(app)
        .put(`/api/items/${fakeId}`)
        .send({ name: 'Teste' })
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/items/:id', () => {
    let testItem;

    beforeEach(async () => {
      testItem = await Item.create({
        name: 'Product to Delete',
        price: 75.00,
        stockQuantity: 5
      });
    });

    test('should delete existing item', async () => {
      const response = await request(app)
        .delete(`/api/items/${testItem.id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('deleted');

      // Verify it was actually deleted
      const deletedItem = await Item.findByPk(testItem.id);
      expect(deletedItem).toBeNull();
    });

    test('should return 404 for non-existent ID', async () => {
      const fakeId = '550e8400-e29b-41d4-a716-446655440000';
      
      const response = await request(app)
        .delete(`/api/items/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('Error Scenarios', () => {
    test('should handle malformed ID', async () => {
      const response = await request(app)
        .get('/api/items/invalid-id')
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    test('should validate data types in filters', async () => {
      const response = await request(app)
        .get('/api/items?minPrice=não-é-número')
        .expect(500);

      expect(response.body.success).toBe(false);
    });
  });
});