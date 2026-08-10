const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const {
  getAllVendors,
  createVendor,
  updateVendor,
  deleteVendor
} = require('../controllers/vendor.controller');

router.get('/', authMiddleware, getAllVendors);
router.post('/', authMiddleware, createVendor);
router.put('/:id', authMiddleware, updateVendor);
router.delete('/:id', authMiddleware, deleteVendor);

module.exports = router;