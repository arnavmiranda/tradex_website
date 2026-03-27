const pool = require('../config/database');
const mockExchange = require('../services/exchange/mock.service');

// GET /api/v1/portfolio/holdings
exports.getHoldings = async (req, res) => {
    let userId = req.user && req.user.id ? req.user.id : null;
    if (!userId) {
        const testUser = await pool.query('SELECT id FROM users LIMIT 1');
        if (testUser.rows.length) userId = testUser.rows[0].id;
        else return res.json([]);
    }

    try {
        const result = await pool.query('SELECT * FROM holdings WHERE user_id = $1 AND quantity > 0 ORDER BY symbol ASC', [userId]);
        
        // Map synchronous initial LTP resolving pop-in
        const holdings = result.rows.map(row => {
            const liveData = mockExchange.instruments[row.symbol];
            return {
                ...row,
                initial_ltp: liveData ? liveData.ltp : row.avg_price
            };
        });

        res.json(holdings);
    } catch (e) {
        res.status(500).json({ error: 'Failed to fetch active holdings arrays' });
    }
};

// GET /api/v1/portfolio/summary
exports.getSummary = async (req, res) => {
    let userId = req.user && req.user.id ? req.user.id : null;
    if (!userId) {
        const testUser = await pool.query('SELECT id FROM users LIMIT 1');
        if (testUser.rows.length) userId = testUser.rows[0].id;
        else return res.json({ totalValue: 0, investedValue: 0, unrealisedPL: 0, availableCash: 0 });
    }

    try {
        const userRes = await pool.query('SELECT cash_balance FROM users WHERE id = $1', [userId]);
        if (!userRes.rows.length) return res.status(404).json({ error: 'User mapping fault' });
        
        const availableCash = Number(userRes.rows[0].cash_balance);

        const holdingsRes = await pool.query('SELECT symbol, quantity, avg_price FROM holdings WHERE user_id = $1', [userId]);
        
        let investedValue = 0;
        let currentValue = 0;

        holdingsRes.rows.forEach(h => {
            const qty = Number(h.quantity);
            const avg = Number(h.avg_price);
            const liveData = mockExchange.instruments[h.symbol];
            const ltp = liveData ? liveData.ltp : avg;

            investedValue += (qty * avg);
            currentValue += (qty * ltp);
        });

        const unrealisedPL = currentValue - investedValue;
        const totalValue = availableCash + currentValue;

        res.json({
            availableCash,
            investedValue,
            currentValue,
            unrealisedPL,
            totalValue
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Failed to execute math derivations' });
    }
};
