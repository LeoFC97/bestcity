const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const fileUpload = require('express-fileupload');
const cors = require('cors');
const { swaggerUi, specs } = require('./config/swagger');
const { requestId, requestLogger } = require('./middlewares/logging');
const { handleError } = require('./utils/errorHandler');
const logger = require('./config/logger');
const user = require('./routes/userRoute');
const product = require('./routes/productRoute');
const order = require('./routes/orderRoute');
const payment = require('./routes/paymentRoute');
const item = require('./routes/itemRoute');
const health = require('./routes/healthRoute');

const app = express();

app.set('trust proxy', 1);

app.use(cors({
    origin: process.env.NODE_ENV === 'production' 
        ? ['https://bestcity.com', 'https://www.bestcity.com']
        : ['http://localhost:3000', 'http://localhost:4000'],
    credentials: true
}));

app.use(requestId);

app.use(requestLogger);

app.use(express.json());
app.use(cookieParser());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(fileUpload());



app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
    explorer: true,
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'BestCity API Documentation',
}));

app.use('/health', health);

app.use('/api/v1', user);
app.use('/api/v1', product);
app.use('/api/v1', order);
app.use('/api/v1', payment);
app.use('/api/items', item);

app.use(handleError);

__dirname = path.resolve();
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '/frontend/build')))

    app.get('*', (req, res) => {
        res.sendFile(path.resolve(__dirname, 'frontend', 'build', 'index.html'))
    });
} else {
    app.get('/', (req, res) => {
        res.send(`
            <html>
                <head>
                    <title>BestCity API</title>
                    <style>
                        body { font-family: Arial, sans-serif; margin: 50px; text-align: center; }
                        .container { max-width: 600px; margin: 0 auto; }
                        .btn { background: #007bff; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 10px; display: inline-block; }
                        .btn:hover { background: #0056b3; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <h1>🏢 BestCity API Server</h1>
                        <p>Real Estate Investment Platform with Cryptocurrency Payments</p>
                        <p>Server is Running! 🚀</p>
                        
                        <div>
                            <a href="/api-docs" class="btn">📖 API Documentation (Swagger)</a>
                            <a href="/health" class="btn">🏥 Health Check</a>
                            <a href="/health/detailed" class="btn">📊 System Info</a>
                        </div>
                        
                        <div style="margin-top: 30px;">
                            <p><strong>Available Endpoints:</strong></p>
                            <ul style="text-align: left; display: inline-block;">
                                <li>🏠 Products: <code>/api/v1/products</code></li>
                                <li>📦 Orders: <code>/api/v1/orders</code></li>
                                <li>💳 Payments: <code>/api/v1/payments</code></li>
                                <li>🔧 Items: <code>/api/items</code></li>
                            </ul>
                            <p style="margin-top: 20px; color: #28a745;"><strong>Database: SQLite (Primary)</strong></p>
                        </div>
                    </div>
                </body>
            </html>
        `);
    });
}

module.exports = app;