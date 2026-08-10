const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const { createPurchase, getAllPurchases, getPurchaseById } = require('../controllers/purchase.controller');

router.get('/', authMiddleware, getAllPurchases);
router.get('/:id', authMiddleware, getPurchaseById);
router.post('/', authMiddleware, createPurchase);

module.exports = router;