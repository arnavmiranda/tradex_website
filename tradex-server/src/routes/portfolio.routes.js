const express = require('express');
const router = express.Router();
const portfolioController = require('../controllers/portfolio.controller');

router.get('/holdings', portfolioController.getHoldings);
router.get('/summary', portfolioController.getSummary);

module.exports = router;
