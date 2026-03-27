const pool = require('../config/database');
const mockExchange = require('../services/exchange/mock.service');

// GET /api/v1/market/instruments
exports.getInstruments = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM instruments ORDER BY symbol ASC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching instruments:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// GET /api/v1/market/quote/:symbol
exports.getQuote = async (req, res) => {
  const { symbol } = req.params;
  try {
    const result = await pool.query('SELECT * FROM instruments WHERE symbol = $1', [symbol.toUpperCase()]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Instrument not found' });
    }
    const instrument = result.rows[0];

    // Read real-time data from MockExchangeService if available
    const marketData = mockExchange.instruments[symbol.toUpperCase()];
    
    // Derived stats for demo
    let ltp = 0;
    let volume = 0;
    let change = 0;
    let changePercent = 0;
    
    if (marketData) {
      ltp = marketData.ltp;
      volume = marketData.volume;
      change = Math.round(marketData.baseChange * 100) / 100;
      
      if (marketData.ltp - marketData.baseChange !== 0) {
          changePercent = Math.round((marketData.baseChange / (marketData.ltp - marketData.baseChange)) * 100 * 100) / 100;
      }
    } else {
      // Fallback if not tracked in mock
      ltp = (instrument.circuit_upper + instrument.circuit_lower) / 2;
    }

    const open = Math.round((ltp - change) * 100) / 100;
    const high = Math.round(open * 1.01 * 100) / 100;
    const low = Math.round(open * 0.99 * 100) / 100;
    const close = open;

    res.json({
      ...instrument,
      ltp,
      open,
      high,
      low,
      close,
      volume,
      change,
      changePercent,
      bestBid: Math.round((ltp - 0.25) * 100) / 100,
      bestAsk: Math.round((ltp + 0.25) * 100) / 100
    });

  } catch (error) {
    console.error('Error fetching quote:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// GET /api/v1/market/depth/:symbol
exports.getDepth = async (req, res) => {
  const { symbol } = req.params;
  
  const marketData = mockExchange.instruments[symbol.toUpperCase()];
  if (!marketData) {
    return res.status(404).json({ error: 'Market depth not available for this symbol' });
  }

  const depth = mockExchange.generateDepth(marketData.ltp);
  res.json({
    symbol: symbol.toUpperCase(),
    bids: depth.bids,
    asks: depth.asks
  });
};

// GET /api/v1/market/ohlc/:symbol
exports.getOHLC = async (req, res) => {
  const { symbol } = req.params;
  
  const marketData = mockExchange.instruments[symbol.toUpperCase()];
  if (!marketData) {
    return res.status(404).json({ error: 'OHLC data not available for this symbol' });
  }

  const dataPoints = 100;
  
  // Synthetic generation backward in time
  const ohlcData = [];
  let currentAnchor = marketData.ltp;
  // 5m in ms = 300000
  let currentTimestamp = Date.now();

  for (let i = 0; i < dataPoints; i++) {
    // Generate backwards step
    const walk = (Math.random() * 0.004) - 0.002; // +/- 0.2% max per candle
    const previousClose = Math.round((currentAnchor / (1 + walk)) * 100) / 100;
    
    // Intra-candle volatility
    const variance = currentAnchor * 0.0015; 
    const high = Math.round((Math.max(currentAnchor, previousClose) + (Math.random() * variance)) * 100) / 100;
    const low = Math.round((Math.min(currentAnchor, previousClose) - (Math.random() * variance)) * 100) / 100;
    
    // time parameter mapped for lightweight-charts payload format (unix seconds)
    ohlcData.unshift({
      time: Math.floor(currentTimestamp / 1000), 
      open: previousClose,
      high: high,
      low: low,
      close: currentAnchor,
      volume: Math.floor(Math.random() * 50000) + 1000
    });

    currentAnchor = previousClose;
    currentTimestamp -= 5 * 60 * 1000; // Subtract 5 mins
  }

  res.json(ohlcData);
};

// GET /api/v1/market/search?q=
exports.search = async (req, res) => {
    const query = req.query.q;
    if (!query) return res.json([]);
    try {
        const result = await pool.query(
            "SELECT symbol, name, exchange FROM instruments WHERE symbol ILIKE $1 OR name ILIKE $2 LIMIT 5",
            [`%${query}%`, `%${query}%`]
        );
        res.json(result.rows);
    } catch (e) {
        console.error('Search error structurally blocked:', e);
        res.status(500).json({ error: 'Search native query engine failed' });
    }
};
