const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/orders.controller');

router.post('/', ordersController.placeOrder);
router.get('/', ordersController.getOrders);

module.exports = router;
