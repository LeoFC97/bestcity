const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'BestCity API',
      version: '1.0.0',
      description: 'Real Estate Investment Platform with Cryptocurrency Payments',
      contact: {
        name: 'BestCity Team',
        email: 'dev@bestcity.com',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:4000',
        description: 'Development server',
      },
      {
        url: 'https://api.bestcity.com',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'token',
        },
      },
      schemas: {
        Product: {
          type: 'object',
          required: ['name', 'price', 'description'],
          properties: {
            _id: { type: 'string' },
            name: { type: 'string', example: 'Luxury Apartment Downtown' },
            description: { type: 'string' },
            price: { type: 'number', example: 500000 },
            ratings: { type: 'number', minimum: 0, maximum: 5 },
            images: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  public_id: { type: 'string' },
                  url: { type: 'string' },
                },
              },
            },
            category: { type: 'string' },
            stock: { type: 'number' },
            numOfReviews: { type: 'number' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Item: {
          type: 'object',
          required: ['name', 'price'],
          properties: {
            _id: { type: 'string' },
            name: { type: 'string', example: 'Modern Villa' },
            description: { type: 'string' },
            price: { type: 'number', example: 750000 },
            category: { type: 'string' },
            inStock: { type: 'boolean', default: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        Order: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            orderItems: {
              type: 'array',
              items: { $ref: '#/components/schemas/Product' },
            },
            userId: { type: 'string' },
            paymentInfo: { type: 'object' },
            totalPrice: { type: 'number' },
            orderStatus: {
              type: 'string',
              enum: ['Processing', 'Shipped', 'Delivered'],
              default: 'Processing',
            },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
          },
        },
        Success: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string' },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
      {
        cookieAuth: [],
      },
    ],
  },
  apis: [
    './server/routes/productRoute.js', 
    './server/routes/orderRoute.js',
    './server/routes/paymentRoute.js',
    './server/routes/itemRoute.js',
    './server/routes/healthRoute.js'
  ], // paths to files containing OpenAPI definitions (excluding user routes)
};

const specs = swaggerJsdoc(options);

module.exports = {
  swaggerUi,
  specs,
};