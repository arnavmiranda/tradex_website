const express = require('express');
const router = express.Router();
const authService = require('../services/auth.service');
const { verifyToken } = require('../middleware/auth');

router.post('/register', async (req, res) => {
  try {
    const { email, password, fullName, panNumber } = req.body;
    const result = await authService.registerUser(email, password, fullName, panNumber);
    res.status(201).json(result);
  } catch (err) {
    if (err.message === 'Email already in use') {
      res.status(400).json({ error: err.message });
    } else {
      console.error(err);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await authService.loginUser(email, password);
    res.json(result);
  } catch (err) {
    if (err.message === 'Invalid credentials') {
      res.status(401).json({ error: err.message });
    } else {
      console.error(err);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await authService.getUserById(req.userId);
    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
