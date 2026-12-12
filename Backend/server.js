require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');

const authRoutes       = require('./routes/auth');
const attendanceRoutes = require('./routes/attendance');
const exportRoutes     = require('./routes/export');
const adminRoutes      = require('./routes/admin');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ──
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Serve Frontend (IMPORTANT FIX) ──
app.use(express.static(path.join(__dirname, '../Frontend/pages')));

// ── API Routes ──
app.use('/api/auth',       authRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/export',     exportRoutes);
app.use('/api/admin',      adminRoutes);

// ── Health check ──
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', time: new Date() });
});

// ── Start Server ──
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});