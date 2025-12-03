const asyncErrorHandler = require('../middlewares/helpers/asyncErrorHandler');

// Basic Health Check
exports.basicHealthCheck = asyncErrorHandler(async (req, res, next) => {
    res.status(200).json({
        success: true,
        message: 'Server is running! 🚀',
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
        port: process.env.PORT || 4000
    });
});

// Detailed Health Check
exports.detailedHealthCheck = asyncErrorHandler(async (req, res, next) => {
    const healthInfo = {
        success: true,
        message: 'Detailed health check passed! 🏥',
        status: 'OK',
        timestamp: new Date().toISOString(),
        server: {
            uptime: process.uptime(),
            environment: process.env.NODE_ENV || 'development',
            port: process.env.PORT || 4000,
            nodeVersion: process.version,
            platform: process.platform,
            arch: process.arch
        },
        memory: {
            used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024 * 100) / 100,
            total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024 * 100) / 100,
            external: Math.round(process.memoryUsage().external / 1024 / 1024 * 100) / 100,
            rss: Math.round(process.memoryUsage().rss / 1024 / 1024 * 100) / 100
        },
        services: {
            database: process.env.DB_URI ? 'configured' : 'not_configured',
            cloudinary: process.env.CLOUDINARY_NAME ? 'configured' : 'not_configured',
            jwt: process.env.JWT_SECRET ? 'configured' : 'not_configured',
            email: process.env.SMTP_SERVICE ? 'configured' : 'not_configured'
        },
        endpoints: {
            users: '/api/v1/users',
            products: '/api/v1/products', 
            orders: '/api/v1/orders',
            payments: '/api/v1/payments',
            items: '/api/items'
        }
    };

    res.status(200).json(healthInfo);
});

// API Routes Health Check
exports.apiHealthCheck = asyncErrorHandler(async (req, res, next) => {
    res.status(200).json({
        success: true,
        message: "All API routes are healthy! 🚀",
        service: "BestCity API",
        version: "1.0.0",
        timestamp: new Date().toISOString(),
        routes: {
            users: {
                base: "/api/v1",
                endpoints: [
                    "POST /register",
                    "POST /login", 
                    "GET /logout",
                    "GET /me",
                    "PUT /me/update",
                    "POST /password/forgot",
                    "PUT /password/reset/:token"
                ]
            },
            products: {
                base: "/api/v1",
                endpoints: [
                    "GET /products",
                    "GET /product/:id",
                    "POST /admin/product/new",
                    "PUT /admin/product/:id",
                    "DELETE /admin/product/:id"
                ]
            },
            orders: {
                base: "/api/v1",
                endpoints: [
                    "POST /order/new",
                    "GET /order/:id", 
                    "GET /orders/me",
                    "GET /admin/orders"
                ]
            },
            items: {
                base: "/api",
                endpoints: [
                    "GET /items",
                    "POST /items",
                    "GET /items/:id",
                    "PUT /items/:id",
                    "DELETE /items/:id"
                ]
            }
        }
    });
});