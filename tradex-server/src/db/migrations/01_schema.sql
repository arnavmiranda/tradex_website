-- Users
CREATE TABLE users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email       VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name   VARCHAR(255) NOT NULL,
  pan_number  VARCHAR(10),
  cash_balance NUMERIC(15, 2) NOT NULL DEFAULT 100000.00,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Instruments (the tradeable stocks)
CREATE TABLE instruments (
  symbol      VARCHAR(20) PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  exchange    VARCHAR(10) NOT NULL DEFAULT 'NSE',
  circuit_upper NUMERIC(10, 2),
  circuit_lower NUMERIC(10, 2),
  lot_size    INTEGER DEFAULT 1
);

-- Orders
CREATE TABLE orders (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id),
  symbol      VARCHAR(20) NOT NULL REFERENCES instruments(symbol),
  side        VARCHAR(4) NOT NULL CHECK (side IN ('BUY', 'SELL')),
  order_type  VARCHAR(20) NOT NULL CHECK (order_type IN ('MARKET','LIMIT','STOP_LOSS','GTT')),
  product     VARCHAR(10) NOT NULL CHECK (product IN ('INTRADAY','DELIVERY')),
  quantity    INTEGER NOT NULL,
  price       NUMERIC(10, 2),
  trigger_price NUMERIC(10, 2),
  filled_qty  INTEGER NOT NULL DEFAULT 0,
  status      VARCHAR(20) NOT NULL DEFAULT 'PENDING'
              CHECK (status IN ('PENDING','OPEN','PARTIAL','FILLED','CANCELLED','REJECTED')),
  exchange_order_id VARCHAR(100),
  placed_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Trades (every fill that happened)
CREATE TABLE trades (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id    UUID NOT NULL REFERENCES orders(id),
  user_id     UUID NOT NULL REFERENCES users(id),
  symbol      VARCHAR(20) NOT NULL,
  side        VARCHAR(4) NOT NULL,
  quantity    INTEGER NOT NULL,
  price       NUMERIC(10, 2) NOT NULL,
  traded_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Holdings (current positions)
CREATE TABLE holdings (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id),
  symbol      VARCHAR(20) NOT NULL,
  quantity    INTEGER NOT NULL DEFAULT 0,
  avg_price   NUMERIC(10, 2) NOT NULL DEFAULT 0,
  UNIQUE(user_id, symbol)
);

-- Watchlist
CREATE TABLE watchlist (
  user_id     UUID NOT NULL REFERENCES users(id),
  symbol      VARCHAR(20) NOT NULL REFERENCES instruments(symbol),
  added_at    TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, symbol)
);
