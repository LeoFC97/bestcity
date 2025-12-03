const express = require('express');
const { basicHealthCheck, detailedHealthCheck, apiHealthCheck } = require('../controllers/healthController');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Health Check
 *   description: Server health monitoring endpoints
 */

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Basic health check
 *     tags: [Health Check]
 *     responses:
 *       200:
 *         description: Server is running
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Server is running! 🚀"
 *                 status:
 *                   type: string
 *                   example: "OK"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 uptime:
 *                   type: number
 *                   example: 123.456
 *                 environment:
 *                   type: string
 *                   example: "development"
 *                 port:
 *                   type: number
 *                   example: 4000
 */

/**
 * @swagger
 * /health/detailed:
 *   get:
 *     summary: Detailed health check with system information
 *     tags: [Health Check]
 *     responses:
 *       200:
 *         description: Detailed system health information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Detailed health check passed! 🏥"
 *                 server:
 *                   type: object
 *                   properties:
 *                     uptime:
 *                       type: number
 *                     environment:
 *                       type: string
 *                     nodeVersion:
 *                       type: string
 *                 memory:
 *                   type: object
 *                   properties:
 *                     used:
 *                       type: number
 *                     total:
 *                       type: number
 *                 services:
 *                   type: object
 *                   properties:
 *                     database:
 *                       type: string
 *                       example: "configured"
 *                     cloudinary:
 *                       type: string
 *                       example: "configured"
 */

/**
 * @swagger
 * /health/api:
 *   get:
 *     summary: API routes health check
 *     tags: [Health Check]
 *     responses:
 *       200:
 *         description: List of all available API routes
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "All API routes are healthy! 🚀"
 *                 service:
 *                   type: string
 *                   example: "BestCity API"
 *                 routes:
 *                   type: object
 */

// Basic health check
router.route('/').get(basicHealthCheck);

// Detailed health check with system info
router.route('/detailed').get(detailedHealthCheck);

// API routes health check
router.route('/api').get(apiHealthCheck);

module.exports = router;