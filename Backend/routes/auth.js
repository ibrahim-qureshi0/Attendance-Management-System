const express  = require('express');
const bcrypt   = require('bcrypt');
const jwt      = require('jsonwebtoken');
const pool     = require('../config/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'Email and password required.' });

  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0)
      return res.status(401).json({ error: 'Invalid credentials.' });

    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials.' });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/register  (Admin only via seeding, but exposed for admin panel)
router.post('/register', async (req, res) => {
  const { name, email, password, role, roll_number, department_id, semester } = req.body;
  if (!name || !email || !password || !role)
    return res.status(400).json({ error: 'name, email, password, role required.' });

  try {
    const hashed = await bcrypt.hash(password, 10);
    const userRes = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1,$2,$3,$4) RETURNING id, name, email, role',
      [name, email, hashed, role]
    );
    const newUser = userRes.rows[0];

    if (role === 'student') {
      if (!roll_number || !department_id || !semester)
        return res.status(400).json({ error: 'roll_number, department_id, semester required for students.' });
      await pool.query(
        'INSERT INTO students (user_id, roll_number, department_id, semester) VALUES ($1,$2,$3,$4)',
        [newUser.id, roll_number, department_id, semester]
      );
    }

    res.status(201).json({ message: 'User registered.', user: newUser });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Email or roll number already exists.' });
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;