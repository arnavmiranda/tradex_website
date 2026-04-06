const express = require('express');
const router = express.Router();
const portfolioController = require('../controllers/portfolio.controller');
const { verifyToken } = require('../middleware/auth.middleware');

router.get('/holdings', verifyToken, portfolioController.getHoldings);
router.get('/summary', verifyToken, portfolioController.getSummary);

module.exports = router;
