const { v4: uuidv4 } = require('uuid');
const logger = require('../config/logger');

// Middleware para adicionar Request ID
const requestId = (req, res, next) => {
    req.requestId = uuidv4();
    res.set('X-Request-ID', req.requestId);
    next();
};

// Middleware para logging de requests
const requestLogger = (req, res, next) => {
    const start = Date.now();
    
    // Log da request inicial
    logger.http(`[${req.requestId}] ${req.method} ${req.originalUrl} - IP: ${req.ip || req.connection.remoteAddress}`, {
        requestId: req.requestId,
        method: req.method,
        url: req.originalUrl,
        ip: req.ip || req.connection.remoteAddress,
        userAgent: req.get('User-Agent'),
        body: req.method !== 'GET' ? req.body : undefined
    });

    // Interceptar a resposta
    const originalSend = res.send;
    res.send = function(data) {
        const duration = Date.now() - start;
        
        // Log da resposta
        logger.http(`[${req.requestId}] ${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`, {
            requestId: req.requestId,
            method: req.method,
            url: req.originalUrl,
            statusCode: res.statusCode,
            duration: `${duration}ms`,
            responseSize: data ? Buffer.byteLength(data, 'utf8') : 0
        });

        return originalSend.call(this, data);
    };

    next();
};

module.exports = {
    requestId,
    requestLogger
};