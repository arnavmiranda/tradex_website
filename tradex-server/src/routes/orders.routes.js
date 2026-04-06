const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/orders.controller');
const { verifyToken } = require('../middleware/auth.middleware');

router.post('/', verifyToken, ordersController.placeOrder);
router.get('/', verifyToken, ordersController.getOrders);

module.exports = router;
