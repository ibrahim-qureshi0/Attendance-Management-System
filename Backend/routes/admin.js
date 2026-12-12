const express = require('express');
const bcrypt  = require('bcrypt');
const pool    = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate, authorize('admin'));

// ── USERS ──
router.get('/users', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.role, u.created_at,
              st.roll_number, st.semester, d.name AS department
       FROM users u
       LEFT JOIN students st ON st.user_id=u.id
       LEFT JOIN departments d ON st.department_id=d.id
       ORDER BY u.role, u.name`
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/users/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM users WHERE id=$1', [req.params.id]);
    res.json({ message: 'User deleted.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── DEPARTMENTS ──
router.get('/departments', async (req, res) => {
  try {
    const r = await pool.query('SELECT * FROM departments ORDER BY name');
    res.json(r.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/departments', async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'name required.' });
  try {
    const r = await pool.query('INSERT INTO departments (name) VALUES ($1) RETURNING *', [name]);
    res.status(201).json(r.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── SUBJECTS ──
router.get('/subjects', async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT s.*, d.name AS department, u.name AS teacher_name
       FROM subjects s
       LEFT JOIN departments d ON s.department_id=d.id
       LEFT JOIN users u ON s.teacher_id=u.id
       ORDER BY s.name`
    );
    res.json(r.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/subjects', async (req, res) => {
  const { name, code, department_id, teacher_id } = req.body;
  if (!name || !code) return res.status(400).json({ error: 'name and code required.' });
  try {
    const r = await pool.query(
      'INSERT INTO subjects (name, code, department_id, teacher_id) VALUES ($1,$2,$3,$4) RETURNING *',
      [name, code, department_id || null, teacher_id || null]
    );
    res.status(201).json(r.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/subjects/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM subjects WHERE id=$1', [req.params.id]);
    res.json({ message: 'Subject deleted.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── STATS ──
router.get('/stats', async (req, res) => {
  try {
    const [users, subjects, sessions, records] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM users'),
      pool.query('SELECT COUNT(*) FROM subjects'),
      pool.query('SELECT COUNT(*) FROM sessions'),
      pool.query("SELECT COUNT(*) FROM attendance WHERE status='present'"),
    ]);
    res.json({
      total_users:    parseInt(users.rows[0].count),
      total_subjects: parseInt(subjects.rows[0].count),
      total_sessions: parseInt(sessions.rows[0].count),
      total_present:  parseInt(records.rows[0].count),
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;