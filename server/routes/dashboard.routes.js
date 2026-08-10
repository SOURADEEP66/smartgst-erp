const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const { getSalesSummary, getGstSummary, getLowStock, getTopProducts } = require('../controllers/dashboard.controller');

router.get('/sales-summary', authMiddleware, getSalesSummary);
router.get('/gst-summary', authMiddleware, getGstSummary);
router.get('/low-stock', authMiddleware, getLowStock);
router.get('/top-products', authMiddleware, getTopProducts);

module.exports = router;