const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'tradex',
  password: process.env.DB_PASSWORD || 'postgres',
  port: process.env.DB_PORT || 5432,
});

async function run() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_watchlists (
        user_id UUID NOT NULL,
        symbol VARCHAR(20) NOT NULL,
        added_at TIMESTAMP DEFAULT NOW(),
        PRIMARY KEY(user_id, symbol)
      )
    `);
    console.log("Created user_watchlists table successfully.");
  } catch (err) {
    console.error("Error creating table:", err);
  } finally {
    pool.end();
  }
}

run();
