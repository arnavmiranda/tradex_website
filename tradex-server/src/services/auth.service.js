const pool = require('../config/database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

class AuthService {
  async registerUser(email, password, fullName, panNumber) {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      throw new Error('Email already in use');
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const result = await pool.query(
      `INSERT INTO users (email, password_hash, full_name, pan_number) 
       VALUES ($1, $2, $3, $4) RETURNING id, email, full_name, pan_number, cash_balance`,
      [email, passwordHash, fullName, panNumber]
    );

    const user = result.rows[0];
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '24h' });

    return { token, user };
  }

  async loginUser(email, password) {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      throw new Error('Invalid credentials');
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    
    if (!isMatch) {
      throw new Error('Invalid credentials');
    }

    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '24h' });

    delete user.password_hash;
    return { token, user };
  }

  async getUserById(id) {
    const result = await pool.query('SELECT id, email, full_name, pan_number, cash_balance FROM users WHERE id = $1', [id]);
    return result.rows[0];
  }
}

module.exports = new AuthService();
