const express = require('express');
const router = express.Router();
const marketController = require('../controllers/market.controller');

router.get('/instruments', marketController.getInstruments);
router.get('/quote/:symbol', marketController.getQuote);
router.get('/depth/:symbol', marketController.getDepth);
router.get('/ohlc/:symbol', marketController.getOHLC);
router.get('/search', marketController.search);

module.exports = router;
