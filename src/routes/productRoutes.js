const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

// Public: អ្នកណាក៏មើលបញ្ជីទំនិញបានដែរ
router.get('/', productController.getAllProducts);

// User & Admin: ឱ្យតែ Login មាន Token អាចបន្ថែម និងកែប្រែបាន
router.post('/', verifyToken, productController.createProduct);
router.put('/:id', verifyToken, productController.updateProduct);

// Admin Only: ទាល់តែមាន Role ជា admin ទើបអាចលុបបាន
router.delete('/:id', verifyToken, authorizeRoles('admin'), productController.deleteProduct);

module.exports = router;