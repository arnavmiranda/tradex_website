System Architecture Overview
Here's the full picture of how the broker web layer connects to the TradeX engine — including the mock boundary that exists right now:
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation-duration: 0.25s;
    animation-timing-function: cubic-bezier(0.19, 1, 0.22, 1);
  }
VvisualizeVvisualize show_widget
Visual Design Direction
The aesthetic needs to communicate one thing immediately: this is where real money moves. Think Bloomberg Terminal meets modern Indian fintech. Dense, dark, surgical. The design must never feel playful — it must feel precise.
Color system: A near-black base (#080D1A) with a dark navy surface (#0F1629). All text in cool off-white (#E2E8F0). Gains and buys are pure emerald (#10B981). Losses and sells are pure red (#EF4444). UI accents — buttons, links, active states — in electric blue (#3B82F6). Pending/neutral states in amber (#F59E0B). These five colors and nothing else. No pastels, no gradients in UI elements.
Typography: IBM Plex Mono for every single number, price, quantity, and timestamp on the platform. This is non-negotiable — monospace numbers allow a user's eyes to track changes in digits without the surrounding text shifting. IBM Plex Sans for all labels, headings, and navigation. The contrast between the two typefaces creates the visual language: structure vs. data.
Data density philosophy: Trading UIs are inherently information-dense. Don't fight it. Embrace tight line heights, small but legible type (12-13px is fine for data tables), and ruthless use of negative space only in navigation and layout chrome. The trading panels themselves should feel like they're filled to the right level of density — not sparse like a landing page.
Signature interactions: Price cells flash green or red for ~400ms when a value updates, then fade back to normal. This is the single most important micro-interaction on the platform. Order book rows animate height as depth changes. The LTP number has a subtle counter animation when it ticks up or down.

Site Map and Page Structure
Here's the complete page hierarchy:
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation-duration: 0.25s;
    animation-timing-function: cubic-bezier(0.19, 1, 0.22, 1);
  }
VvisualizeVvisualize show_widget
Page-by-Page Layout Design
The Landing Page (/)
This is the only page a non-authenticated user will meaningfully see. Its job is to communicate credibility instantly. Three sections:
The hero takes the full viewport. Left side: a tagline ("Trade India's markets. Institutional speed, open access."), a short sub-headline about low-latency infrastructure, and two CTAs — "Open account" (primary, filled blue) and "See how it works" (secondary, ghost button). Right side: a live-ish ticker panel showing a handful of simulated stocks with price, change %, and a tiny sparkline. Even on the landing page, the numbers should feel alive.
The how it works section is three icon-cards: "Place an order", "Matched in microseconds", "Settled instantly." This communicates the underlying architecture without explaining it technically.
The footer carries basic legal stub text, links to an About page, and a "For developers / API" link placeholder.
No navbar with many links. Just a top bar with the logo, "Login", and "Open account."

Login and Register (/login, /register)
Minimal, centered card layout. The entire page background is a very dark navy with a subtle dot-grid texture. The card itself is a slightly lighter surface. No decorative illustrations — keep it professional.
Login form: Email, password, "Forgot password?" link, submit button. Below the card: "Don't have an account? Register."
Register form: Full name, email, password, confirm password, and a "PAN number" field (stub — important for live launch, just validate format for now). A checkbox: "I agree to the terms." Submit. Below: "Already have an account? Login."
Both forms do client-side validation first (React Hook Form + Zod schema), then show field-level errors inline. No alert boxes.

Dashboard Shell (wraps all protected routes)
Every protected page shares this persistent shell. It's a classic trading platform layout:
Top navbar (fixed, 56px tall): Logo on the far left. In the center: a search bar that lets you type a stock symbol/name and jump directly to that instrument's market view. On the right: a small "Available funds: ₹X,XXX" display, a bell icon for notifications, and the user avatar with a dropdown (Profile, Settings, Logout).
Left sidebar (240px wide, collapsible): This is the watchlist. A list of instruments the user has bookmarked. Each row shows the symbol, LTP, and change % color-coded green or red. Clicking any row navigates to that instrument's market view. At the top of the sidebar is an "Add to watchlist" search. At the bottom: a compact market status indicator (Market open / Pre-open / Closed) with a clock countdown to the next state change.
Main content area: Everything to the right of the sidebar. This is where the page-specific content renders (React Router outlet).

Overview Page (/dashboard)
The default route when you log in. This is a summary/home screen.
Top strip: Four stat cards in a row — "Portfolio value", "Today's P&L", "Available cash", "Open orders count." Each card is compact (no chart, just number + label + small change indicator).
Below, two columns:
Left column (60% width): A "Market snapshot" — a table of ~15 most-traded stocks with their LTP, change, and change %. Clicking any row navigates to that instrument. This updates in real time via WebSocket. Above the table: a market breadth indicator — "Advances: 847 | Declines: 342 | Unchanged: 91" — simple text counts.
Right column (40% width): Recent activity — last 5 orders placed (filled, pending, cancelled), each as a compact card showing symbol, type (BUY/SELL), qty, price, status. Below that: news/announcements placeholder (just dummy cards for now).

Market / Instrument View (/dashboard/market/:symbol)
This is the most complex and important page. It's split into three zones.
Left zone (65% width, top half): The price chart. A candlestick/OHLC chart using lightweight-charts (the TradingView library — it's open source, free, and built specifically for this use case). Above the chart: the stock name, exchange (NSE/BSE), current LTP in large monospace text, change and change % for the day, and a row of day stats: Open, High, Low, Volume, Prev Close, Circuit limits (upper/lower). Below the chart: time interval buttons — 1m, 5m, 15m, 1H, 1D.
Left zone (65% width, bottom half): The trade tape — a scrolling list of recent trades for this instrument. Each row: timestamp (microsecond precision), price (color-coded by whether it hit the bid or ask), quantity. New rows stream in at the top. This is the most viscerally real-time thing on the page — it should feel alive.
Right zone (35% width): Split into two halves vertically.
Top half: Order book depth. This is two columns side by side — Bid (green) and Ask (red). Each column shows the top 10 price levels. Each row: price | quantity. Bars behind each row indicate relative depth (a wider green bar = more buy orders at that price). The spread (difference between best bid and ask) is shown clearly in the middle. This updates live.
Bottom half: Order placement form. Tabs at the top: "Regular" and future placeholders. A Buy/Sell toggle (large, color-coded). Fields: Order type (Market / Limit / Stop-Loss / GTT), Quantity, Price (disabled for market orders), Product type (Intraday / Delivery). A compact summary: "Margin required: ₹XXX" or "Order value: ₹XXX". A large "Place order" button. Below that: "Available funds: ₹X,XXX."
This layout was deliberately designed so a user's eyes never have to travel far. Market data is on the left; action (order form) is on the right. The order book sits above the order form — you look at depth to decide where to place, then place it immediately below.

Portfolio Page (/dashboard/portfolio)
Three sections:
Summary bar at top: Total portfolio value (invested + unrealised P&L), day's P&L, overall P&L. Each as a number with the delta shown in green or red.
Holdings table: Columns — Symbol, Qty, Avg cost, LTP, Current value, P&L (₹), P&L (%), Day change. Each row's P&L cells are color-coded. Clicking a row navigates to that instrument's market view. The LTP column updates live via WebSocket. A "Sell" button on each row that pre-fills the order form.
Cash & margin section: A small panel showing: Total funds, Used margin, Available for trading.

Orders Page (/dashboard/orders)
Two tabs: "Open orders" and "Order history."
Open orders tab: A table of all pending/partially-filled orders. Columns — Symbol, Type (LIMIT/MARKET), Side (BUY/SELL), Qty, Filled qty, Price, Status, Placed at. A "Cancel" button on each row that calls DELETE /api/orders/:id. Status updates arrive via WebSocket so the table updates in real time as orders fill.
Order history tab: Same table but read-only, with all completed, cancelled, and rejected orders. Filterable by date range and symbol.

Profile Page (/dashboard/profile)
Simple settings page. Name, email (read-only), PAN (read-only). Password change form. Notification preferences toggle. A "Connected bank accounts" section (stub). Log out button.

Frontend Architecture
The React project should be structured as follows:
src/
├── api/                   # All API call functions (axios instances)
│   ├── auth.js
│   ├── orders.js
│   ├── portfolio.js
│   └── market.js
├── components/
│   ├── common/            # Shared across pages
│   │   ├── PriceCell.jsx  # Flash animation on update
│   │   ├── ChangeTag.jsx  # Green/red +X.XX% badge
│   │   ├── OrderForm.jsx  # Reusable buy/sell form
│   │   └── Spinner.jsx
│   ├── layout/
│   │   ├── Navbar.jsx
│   │   ├── Sidebar.jsx    # Watchlist
│   │   └── DashboardShell.jsx
│   ├── market/
│   │   ├── PriceChart.jsx
│   │   ├── OrderBook.jsx
│   │   ├── TradeTape.jsx
│   │   └── MarketStats.jsx
│   └── portfolio/
│       ├── HoldingsTable.jsx
│       └── SummaryBar.jsx
├── pages/
│   ├── Landing.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Overview.jsx
│   ├── MarketView.jsx
│   ├── Portfolio.jsx
│   ├── Orders.jsx
│   └── Profile.jsx
├── hooks/
│   ├── useWebSocket.js    # WebSocket context consumer
│   ├── useMarketData.js   # Combines WS + React Query
│   └── useAuth.js
├── store/
│   └── useAppStore.js     # Zustand: UI state only
├── context/
│   └── WebSocketContext.jsx
├── lib/
│   ├── axios.js           # Configured axios instance
│   └── formatters.js      # Price formatting, date, currency
└── router.jsx             # React Router v6 configuration
State management strategy: There are two completely separate categories of state in a trading app, and conflating them causes bugs.
The first category is server state — orders, holdings, portfolio value, user data. These are fetched from the REST API and cached. Use TanStack Query (formerly React Query) for all of this. It handles caching, refetching, loading/error states, and invalidation automatically. When an order is placed successfully, you call queryClient.invalidateQueries(['orders']) and the orders list refetches. That's it.
The second category is real-time market state — prices, order book depth, trade tape. This comes exclusively from WebSocket. Never store this in React Query — it's not a request/response paradigm. Instead, maintain a Zustand store that WebSocket messages write into directly. React components subscribe to slices of this store. This means a price update causes only the specific cells showing that symbol to re-render — not the entire page.
The third category is UI state — which tab is active, whether the sidebar is collapsed, which symbol is currently selected. This also lives in Zustand. It's not server data and it's not real-time — it's just local UI coordination.
The PriceCell component deserves special attention. This single component is responsible for the flash animation. It receives a value prop and a symbol prop. Internally, it stores the previous value with useRef. On every render where value !== prevValue, it adds a CSS class (flash-green or flash-red) for 400ms then removes it. This is done with a useEffect and setTimeout. The CSS for these classes uses a keyframe that briefly makes the cell background emerald or red, then fades back. This makes real-time updates immediately visible without being disruptive.
Routing: React Router v6 with a <ProtectedRoute> wrapper component that checks for a valid JWT in localStorage, redirects to /login if absent. The dashboard shell is the layout route — it wraps all protected routes with the persistent navbar and sidebar.

Backend Architecture
The Node/Express server has a clean separation: HTTP routes for request/response interactions, and a WebSocket server running alongside it for real-time push.
server/
├── src/
│   ├── config/
│   │   ├── database.js      # PostgreSQL pool (pg library)
│   │   └── env.js           # Environment variable validation
│   ├── middleware/
│   │   ├── auth.js          # JWT verification middleware
│   │   ├── validate.js      # Request body validation (Zod)
│   │   └── errorHandler.js  # Global error handler
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── orders.routes.js
│   │   ├── portfolio.routes.js
│   │   └── market.routes.js
│   ├── services/
│   │   ├── auth.service.js
│   │   ├── order.service.js
│   │   ├── portfolio.service.js
│   │   ├── market.service.js
│   │   └── exchange/
│   │       ├── interface.js      # Abstract interface (the contract)
│   │       ├── mock.service.js   # Implementation used RIGHT NOW
│   │       └── real.service.js   # Implementation wired to EMS later
│   ├── ws/
│   │   ├── wsServer.js      # Socket.io setup
│   │   └── wsHandlers.js    # Client subscription handling
│   └── db/
│       ├── migrations/      # SQL migration files
│       └── queries/         # Raw SQL query files per domain
├── app.js
└── server.js
The single most important architectural decision is the exchange interface abstraction inside services/exchange/. Right now you have no EMS and no market feed. But you should write code as if you do — by defining a clean interface that your order.service.js and ws/wsServer.js call into, and providing a mock implementation that simulates the exchange behavior. When the real components are ready, you swap the implementation. No other code changes.
The interface looks like this conceptually:
javascript// interface.js — the contract
class ExchangeInterface {
  async submitOrder(order) { throw new Error('Not implemented') }
  subscribeToFeed(symbol, callback) { throw new Error('Not implemented') }
  unsubscribeFromFeed(symbol, callback) { throw new Error('Not implemented') }
}
mock.service.js implements this with simulated price movements and fake order matching. real.service.js will eventually implement it by opening a TCP connection to the EMS and a UDP socket for the market feed.
WebSocket design: Use Socket.io (not raw ws) because it gives you rooms, reconnection logic, and event namespacing for free. When a client connects, it authenticates by sending its JWT. The server verifies it and stores the user ID on the socket. When a client navigates to the market view for "RELIANCE", it emits subscribe:symbol with the symbol name. The server adds that socket to a Socket.io room named market:RELIANCE. When a market update arrives for RELIANCE (from either the mock or real feed), the server broadcasts it to market:RELIANCE room. When the client navigates away, it emits unsubscribe:symbol. This is clean and efficient — you never push data to clients who aren't watching it.

Data Models (PostgreSQL Schema)
sql-- Users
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
  exchange_order_id VARCHAR(100),  -- returned by EMS once wired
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
One important note about holdings: the avg_price field must be updated correctly when new shares are bought. The formula is new_avg = (old_qty * old_avg + new_qty * new_price) / (old_qty + new_qty). This calculation happens in order.service.js when a trade is recorded, inside a database transaction that also debits/credits cash_balance.

REST API Design
All endpoints prefixed with /api/v1/.
Auth:

POST /auth/register — body: {email, password, fullName, panNumber} → returns {token, user}
POST /auth/login — body: {email, password} → returns {token, user}
GET /auth/me — (authenticated) → returns current user object
POST /auth/logout — (authenticated) → invalidates token server-side (simple blacklist in Redis or just rely on expiry)

Market:

GET /market/instruments — returns list of all tradeable symbols with name, exchange, circuit limits
GET /market/quote/:symbol — returns {ltp, open, high, low, close, volume, change, changePercent, upperCircuit, lowerCircuit, bestBid, bestAsk}
GET /market/depth/:symbol — returns {bids: [{price, qty}×10], asks: [{price, qty}×10]}
GET /market/trades/:symbol?limit=50 — returns recent trade tape for that symbol
GET /market/ohlc/:symbol?interval=5m&from=&to= — returns OHLC candles for charting

Orders:

POST /orders — (authenticated) body: {symbol, side, orderType, product, quantity, price?, triggerPrice?} → validates cash, creates order, submits to exchange interface, returns order object
GET /orders?status=OPEN&symbol=&from=&to=&page= — (authenticated) returns paginated order list
DELETE /orders/:id — (authenticated) cancels a pending order (note: per TradeX architecture, once an order enters the matching engine it cannot be cancelled — so this only works if status is still PENDING before submission to EMS)

Portfolio:

GET /portfolio/holdings — (authenticated) returns holdings with current LTP from mock/real feed attached
GET /portfolio/summary — (authenticated) returns {totalValue, investedValue, unrealisedPL, unrealisedPLPct, dayPL, availableCash}
GET /portfolio/trades?from=&to= — (authenticated) returns user's trade history

Watchlist:

GET /watchlist — (authenticated) returns user's watchlist with current quotes
POST /watchlist — body: {symbol} → adds to watchlist
DELETE /watchlist/:symbol → removes from watchlist


Real-Time WebSocket Event Design
Client → Server events:

auth — payload: {token} — must be the first event after connecting
subscribe:symbol — payload: {symbol} — join market feed for this instrument
unsubscribe:symbol — payload: {symbol} — leave market feed

Server → Client events:

market:ltp — {symbol, ltp, change, changePercent, volume} — fires on every trade
market:depth — {symbol, bids:[{price,qty}], asks:[{price,qty}]} — fires on order book change (batched: max 10/sec per symbol)
market:trade — {symbol, price, qty, side, timestamp} — every trade print for the tape
order:update — {orderId, status, filledQty, avgPrice} — when user's order changes state
portfolio:update — {holdings, cash} — after a fill modifies the user's portfolio

The depth update has an intentional throttle. The order book changes constantly during active trading — sending an update on every individual order change would overwhelm the WebSocket. Batch and send at most every 100ms.

The Mock Exchange Service (Critical for Now)
This is what makes the entire platform functional while the real TradeX engine is being built. The mock service lives in services/exchange/mock.service.js and does three things.
First, it simulates market prices. On startup, it loads a list of instruments with starting prices. Every 1–2 seconds, it applies a small random walk to each price: newPrice = currentPrice * (1 + randomBetween(-0.001, 0.001)). This generates realistic-looking ticker movements. It also generates a fake order book by creating 10 synthetic bid levels below the current price and 10 ask levels above, with randomly varying quantities.
Second, it handles order submission. When submitOrder is called, the mock service does a simple simulation: for market orders, it immediately "fills" the order at the current mock LTP. For limit orders, it parks the order and periodically checks if the mock LTP has crossed the limit price, at which point it fills it. When an order fills, the mock calls back into the order service to record the trade in the database, update holdings, and update cash balance — the real database operations happen exactly as they will in production. This means your portfolio, holdings, and order history are fully functional and real even during development.
Third, it fires WebSocket events. Every time a price ticks, the mock calls the WS server's broadcast function to emit market:ltp and market:depth to all subscribers. This means the entire real-time UI pipeline works end-to-end.
When the real exchange components are ready, you implement real.service.js to open a TCP socket to the EMS for order submission and bind a UDP socket for the multicast feed. The app.js has a single line: const exchange = process.env.USE_REAL_EXCHANGE === 'true' ? realService : mockService. Everything else is untouched.
