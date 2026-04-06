const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const marketRoutes = require('./routes/market.routes');
const ordersRoutes = require('./routes/orders.routes');
const portfolioRoutes = require('./routes/portfolio.routes');


const app = express();

app.use(cors({ 
    origin: 'http://localhost:5173', 
    credentials: true, 
    allowedHeaders: ['Content-Type', 'Authorization'] 
}));
app.use(express.json());

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/market', marketRoutes);
app.use('/api/v1/orders', ordersRoutes);
app.use('/api/v1/portfolio', portfolioRoutes);


app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error structurally caught' });
});

module.exports = app;
