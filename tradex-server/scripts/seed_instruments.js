require('dotenv').config();
const pool = require('../src/config/database');

const instruments = [
  { symbol: 'RELIANCE', name: 'Reliance Industries Ltd.', basePrice: 2500 },
  { symbol: 'TCS', name: 'Tata Consultancy Services Ltd.', basePrice: 3800 },
  { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd.', basePrice: 1600 },
  { symbol: 'INFY', name: 'Infosys Ltd.', basePrice: 1450 },
  { symbol: 'ITC', name: 'ITC Ltd.', basePrice: 450 },
  { symbol: 'SBIN', name: 'State Bank of India', basePrice: 650 },
  { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd.', basePrice: 1050 },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd.', basePrice: 1150 },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank Ltd.', basePrice: 1750 },
  { symbol: 'LT', name: 'Larsen & Toubro Ltd.', basePrice: 3400 },
  { symbol: 'AXISBANK', name: 'Axis Bank Ltd.', basePrice: 1000 },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance Ltd.', basePrice: 7200 },
  { symbol: 'MARUTI', name: 'Maruti Suzuki India Ltd.', basePrice: 10500 },
  { symbol: 'HUL', name: 'Hindustan Unilever Ltd.', basePrice: 2400 },
  { symbol: 'WIPRO', name: 'Wipro Ltd.', basePrice: 420 },
  { symbol: 'ASIANPAINT', name: 'Asian Paints Ltd.', basePrice: 3100 },
  { symbol: 'HCLTECH', name: 'HCL Technologies Ltd.', basePrice: 1350 },
  { symbol: 'TATASTEEL', name: 'Tata Steel Ltd.', basePrice: 130 },
  { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical Industries Ltd.', basePrice: 1200 },
  { symbol: 'TITAN', name: 'Titan Company Ltd.', basePrice: 3300 }
];

async function seedInstruments() {
  console.log('Seeding instruments table with raw SQL...');
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    for (const inst of instruments) {
      const upper = Math.round(inst.basePrice * 1.1 * 100) / 100;
      const lower = Math.round(inst.basePrice * 0.9 * 100) / 100;

      const queryText = `
        INSERT INTO instruments (symbol, name, exchange, circuit_upper, circuit_lower, lot_size)
        VALUES ($1, $2, 'NSE', $3, $4, 1)
        ON CONFLICT (symbol) DO NOTHING;
      `;
      const values = [inst.symbol, inst.name, upper, lower];
      
      await client.query(queryText, values);
      console.log(`[SEED] Processed ${inst.symbol}`);
    }

    await client.query('COMMIT');
    console.log('Successfully seeded TradeX instruments.');
  } catch (e) {
    await client.query('ROLLBACK');
    console.error('Error seeding data:', e);
  } finally {
    client.release();
    pool.end();
  }
}

seedInstruments();
