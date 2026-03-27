const pool = require('../config/database');
const mockExchange = require('../services/exchange/mock.service');

// POST /api/v1/orders
exports.placeOrder = async (req, res) => {
  // Authentication stub to allow pure flow testing locally
  let userId = req.user && req.user.id ? req.user.id : null;
  const client = await pool.connect();

  if (!userId) {
     const testUser = await client.query('SELECT id FROM users LIMIT 1');
     if (testUser.rows.length > 0) {
         userId = testUser.rows[0].id;
     } else {
         const newUsr = await client.query(`
            INSERT INTO users (email, password_hash, full_name, cash_balance) 
            VALUES ('test@tradex.local', 'hash', 'Test User', 1000000) RETURNING id
         `);
         userId = newUsr.rows[0].id;
     }
  }

  const { symbol, side, orderType, quantity, price } = req.body;

  try {
    await client.query('BEGIN');

    // 1. Lock user row for transaction isolation
    const userResult = await client.query('SELECT cash_balance FROM users WHERE id = $1 FOR UPDATE', [userId]);
    const currentCash = Number(userResult.rows[0].cash_balance);

    // 2. Resolve Market Price dynamically locking into simulation state
    let executionPrice = price;
    if (orderType === 'MARKET') {
        const mockData = mockExchange.instruments[symbol.toUpperCase()];
        if (!mockData) throw new Error('Symbol not found in live ticker stream');
        executionPrice = mockData.ltp;
    }

    if (side === 'BUY') {
        const requiredMargin = executionPrice * quantity;
        if (currentCash < requiredMargin) {
            throw new Error(`Insufficient Funds. Required: ₹${requiredMargin}, Available: ₹${currentCash}`);
        }
        
        // Deduct margin reserve transactionally
        await client.query('UPDATE users SET cash_balance = cash_balance - $1 WHERE id = $2', [requiredMargin, userId]);
    } else if (side === 'SELL') {
        const holdingRes = await client.query('SELECT quantity FROM holdings WHERE user_id = $1 AND symbol = $2 FOR UPDATE', [userId, symbol]);
        const currentQty = holdingRes.rows.length ? holdingRes.rows[0].quantity : 0;
        
        if (currentQty < quantity) {
            throw new Error(`Insufficient Holdings. Required: ${quantity}, Available: ${currentQty}`);
        }
        
        // Deduct holdings structurally (reserved pending resolution)
        await client.query('UPDATE holdings SET quantity = quantity - $1 WHERE user_id = $2 AND symbol = $3', [quantity, userId, symbol]);
    }

    // 3. Insert PENDING order instance
    const orderResult = await client.query(`
      INSERT INTO orders (user_id, symbol, side, order_type, product, quantity, price, status)
      VALUES ($1, $2, $3, $4, 'INTRADAY', $5, $6, 'PENDING')
      RETURNING *
    `, [userId, symbol, side, orderType, quantity, executionPrice]);

    const newOrder = orderResult.rows[0];

    await client.query('COMMIT');

    // Submit natively into matching pipeline
    mockExchange.submitOrder(newOrder);

    res.status(201).json(newOrder);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Order placement execution blocked:', error);
    res.status(400).json({ error: error.message });
  } finally {
    client.release();
  }
};

// GET /api/v1/orders
exports.getOrders = async (req, res) => {
    let userId = req.user && req.user.id ? req.user.id : null;
    if (!userId) {
        const testUser = await pool.query('SELECT id FROM users LIMIT 1');
        if (testUser.rows.length > 0) userId = testUser.rows[0].id;
        else return res.json([]);
    }

    try {
        const result = await pool.query('SELECT * FROM orders WHERE user_id = $1 ORDER BY placed_at DESC', [userId]);
        res.json(result.rows);
    } catch (e) {
        res.status(500).json({ error: 'Failed to fetch orders schema' });
    }
};
