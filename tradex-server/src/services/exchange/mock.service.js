const ExchangeInterface = require('./interface');
const pool = require('../../config/database');

class MockExchangeService extends ExchangeInterface {
  constructor() {
    super();
    this.io = null;
    this.timer = null;
    this.pendingOrders = [];
    
    this.instruments = {
      'RELIANCE': { ltp: 2500, volume: 154300, baseChange: 0 },
      'HDFCBANK': { ltp: 1600, volume: 92100, baseChange: 0 },
      'INFY':     { ltp: 1450, volume: 45000, baseChange: 0 },
      'TCS':      { ltp: 3800, volume: 22000, baseChange: 0 },
      'SBIN':     { ltp: 650,  volume: 310500, baseChange: 0 },
      'ITC':      { ltp: 450, volume: 14000, baseChange: 0 }
    };
  }

  async loadInstruments() {
    try {
        const res = await pool.query('SELECT symbol, circuit_upper, circuit_lower FROM instruments');
        for (const row of res.rows) {
            if (!this.instruments[row.symbol]) {
                const limitMid = (Number(row.circuit_upper) + Number(row.circuit_lower)) / 2;
                this.instruments[row.symbol] = {
                    ltp: limitMid || 1000,
                    volume: Math.floor(Math.random() * 50000) + 1000,
                    baseChange: 0
                };
            }
        }
        console.log(`[MOCK ENGINE] Seeded ${res.rows.length} dynamic instruments dynamically matching Database states.`);
    } catch (e) {
        console.error("Failed to load instruments structurally into MockEngine:", e);
    }
  }

  init(io) {
    this.loadInstruments();
    this.io = io;
    if (process.env.USE_REAL_EXCHANGE === 'true') {
      return;
    }
    this.timer = setInterval(() => this.tick(), 1500);
  }

  tick() {
    if (!this.io) return;

    for (const [symbol, data] of Object.entries(this.instruments)) {
      const changeTick = (Math.random() * 0.002) - 0.001;
      const newPrice = data.ltp * (1 + changeTick);
      const roundedPrice = Math.round(newPrice * 100) / 100;
      
      data.ltp = roundedPrice;
      data.volume += Math.floor(Math.random() * 50);
      data.baseChange += (data.ltp * changeTick);
      
      const changePercent = (data.baseChange / (data.ltp - data.baseChange)) * 100;

      this.io.to(`market:${symbol}`).emit('market:ltp', {
        symbol: symbol, ltp: data.ltp, change: Math.round(data.baseChange * 100) / 100,
        changePercent: Math.round(changePercent * 100) / 100, volume: data.volume
      });

      const depth = this.generateDepth(roundedPrice);
      this.io.to(`market:${symbol}`).emit('market:depth', {
        symbol: symbol, bids: depth.bids, asks: depth.asks
      });
      
      // Auto-drive simulation matchmaking mechanics based on live active LTP updates
      this.processPendingOrders(symbol, data.ltp);
    }
  }

  generateDepth(currentPrice) {
    const bids = []; const asks = [];
    for (let i = 1; i <= 10; i++) {
        bids.push({ price: Math.round((currentPrice - i * 0.25) * 100) / 100, qty: Math.floor(Math.random() * 200) + 10 });
        asks.push({ price: Math.round((currentPrice + i * 0.25) * 100) / 100, qty: Math.floor(Math.random() * 200) + 10 });
    }
    return { bids, asks };
  }

  async submitOrder(order) {
    console.log(`[ENGINE] Receiving order placement: ${order.id} | ${order.symbol}`);
    this.pendingOrders.push(order);
    
    // Auto fill Market assignments cleanly against active memory price models
    if (order.order_type === 'MARKET') {
        setTimeout(() => this.executeFill(order, this.instruments[order.symbol]?.ltp || order.price), 500);
        this.pendingOrders = this.pendingOrders.filter(o => o.id !== order.id);
    }
    return order;
  }

  processPendingOrders(symbol, tickPrice) {
     for (let i = this.pendingOrders.length - 1; i >= 0; i--) {
        const order = this.pendingOrders[i];
        if (order.symbol === symbol) {
            if (order.order_type === 'LIMIT') {
                if ((order.side === 'BUY' && tickPrice <= order.price) || 
                    (order.side === 'SELL' && tickPrice >= order.price)) {
                    this.executeFill(order, order.price);
                    this.pendingOrders.splice(i, 1);
                }
            }
        }
     }
  }

  async executeFill(order, fillPrice) {
      console.log(`[ENGINE] EXECUTING MATCH - ID: ${order.id} @ ₹${fillPrice}`);
      
      // The second isolated transaction loop ensuring safe completion
      const client = await pool.connect();
      try {
          await client.query('BEGIN');
          
          await client.query("UPDATE orders SET status = 'FILLED', filled_qty = $1, updated_at = NOW() WHERE id = $2", [order.quantity, order.id]);
          await client.query("INSERT INTO trades (order_id, user_id, symbol, side, quantity, price) VALUES ($1, $2, $3, $4, $5, $6)", 
            [order.id, order.user_id, order.symbol, order.side, order.quantity, fillPrice]);
            
          if (order.side === 'BUY') {
              const reservedPrice = order.price;
              const refund = (reservedPrice - fillPrice) * order.quantity; // Price limits variance cleanup
              if (refund > 0) {
                 await client.query('UPDATE users SET cash_balance = cash_balance + $1 WHERE id = $2', [refund, order.user_id]);
              }
              
              const holdRes = await client.query('SELECT quantity, avg_price FROM holdings WHERE user_id = $1 AND symbol = $2 FOR UPDATE', [order.user_id, order.symbol]);
              if (holdRes.rows.length === 0) {
                  await client.query('INSERT INTO holdings (user_id, symbol, quantity, avg_price) VALUES ($1, $2, $3, $4)', [order.user_id, order.symbol, order.quantity, fillPrice]);
              } else {
                  const existing = holdRes.rows[0];
                  const newQty = Number(existing.quantity) + Number(order.quantity);
                  const newAvg = ((Number(existing.quantity) * Number(existing.avg_price)) + (Number(order.quantity) * Number(fillPrice))) / newQty;
                  await client.query('UPDATE holdings SET quantity = $1, avg_price = $2 WHERE user_id = $3 AND symbol = $4', [newQty, newAvg, order.user_id, order.symbol]);
              }
          } else if (order.side === 'SELL') {
              const proceeds = fillPrice * order.quantity;
              await client.query('UPDATE users SET cash_balance = cash_balance + $1 WHERE id = $2', [proceeds, order.user_id]);
          }

          await client.query('COMMIT');
          
          if (this.io) {
              // Trigger client side TanStack updates independently into private user vaults
              this.io.to(`user_${order.user_id}`).emit('order:update', { orderId: order.id, status: 'FILLED', symbol: order.symbol });
              this.io.to(`user_${order.user_id}`).emit('portfolio:update', { userId: order.user_id });
          }
      } catch (e) {
          await client.query('ROLLBACK');
          console.error('[ENGINE] Fill Transaction Error:', e);
      } finally {
          client.release();
      }
  }

  subscribeToFeed(symbol, callback) {}
  unsubscribeFromFeed(symbol, callback) {}
}

module.exports = new MockExchangeService();
