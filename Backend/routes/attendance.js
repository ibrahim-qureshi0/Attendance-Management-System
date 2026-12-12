const express  = require('express');
const pool     = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// ── GET /api/attendance/subjects  (teacher sees their subjects; admin sees all)
router.get('/subjects', async (req, res) => {
  try {
    let query, params;
    if (req.user.role === 'teacher') {
      query  = `SELECT s.*, d.name AS department FROM subjects s LEFT JOIN departments d ON s.department_id=d.id WHERE s.teacher_id=$1`;
      params = [req.user.id];
    } else {
      query  = `SELECT s.*, d.name AS department, u.name AS teacher_name FROM subjects s LEFT JOIN departments d ON s.department_id=d.id LEFT JOIN users u ON s.teacher_id=u.id`;
      params = [];
    }
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── GET /api/attendance/students/:subjectId  (students enrolled in a subject's dept)
router.get('/students/:subjectId', authorize('teacher','admin'), async (req, res) => {
  try {
    const sub = await pool.query('SELECT * FROM subjects WHERE id=$1', [req.params.subjectId]);
    if (!sub.rows.length) return res.status(404).json({ error: 'Subject not found.' });

    const result = await pool.query(
      `SELECT st.id AS student_id, st.roll_number, st.semester, u.name, u.email
       FROM students st JOIN users u ON st.user_id=u.id
       WHERE st.department_id=$1
       ORDER BY st.roll_number`,
      [sub.rows[0].department_id]
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── POST /api/attendance/session  (create a session + mark attendance)
router.post('/session', authorize('teacher','admin'), async (req, res) => {
  const { subject_id, date, start_time, end_time, records } = req.body;
  // records: [{ student_id, status }]
  if (!subject_id || !date || !records?.length)
    return res.status(400).json({ error: 'subject_id, date, records required.' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const sessionRes = await client.query(
      `INSERT INTO sessions (subject_id, teacher_id, date, start_time, end_time)
       VALUES ($1,$2,$3,$4,$5) RETURNING id`,
      [subject_id, req.user.id, date, start_time || null, end_time || null]
    );
    const sessionId = sessionRes.rows[0].id;

    for (const r of records) {
      await client.query(
        `INSERT INTO attendance (session_id, student_id, status) VALUES ($1,$2,$3)
         ON CONFLICT (session_id, student_id) DO UPDATE SET status=$3`,
        [sessionId, r.student_id, r.status]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ message: 'Attendance saved.', session_id: sessionId });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// ── GET /api/attendance/report  (query params: subject_id, student_id, from, to)
router.get('/report', async (req, res) => {
  const { subject_id, student_id, from, to } = req.query;
  try {
    let conditions = ['1=1'];
    let params = [];
    let i = 1;

    if (subject_id) { conditions.push(`se.subject_id=$${i++}`); params.push(subject_id); }
    if (student_id) { conditions.push(`a.student_id=$${i++}`); params.push(student_id); }
    if (from)       { conditions.push(`se.date>=$${i++}`);      params.push(from); }
    if (to)         { conditions.push(`se.date<=$${i++}`);      params.push(to); }

    // Students see only their own records
    if (req.user.role === 'student') {
      const stRes = await pool.query('SELECT id FROM students WHERE user_id=$1', [req.user.id]);
      if (!stRes.rows.length) return res.json([]);
      conditions.push(`a.student_id=$${i++}`);
      params.push(stRes.rows[0].id);
    }

    const sql = `
      SELECT
        a.id, a.status, a.marked_at,
        se.date, se.start_time,
        u.name  AS student_name,
        st.roll_number,
        sub.name AS subject_name, sub.code AS subject_code
      FROM attendance a
      JOIN sessions se  ON a.session_id=se.id
      JOIN students st  ON a.student_id=st.id
      JOIN users u      ON st.user_id=u.id
      JOIN subjects sub ON se.subject_id=sub.id
      WHERE ${conditions.join(' AND ')}
      ORDER BY se.date DESC, st.roll_number
    `;

    const result = await pool.query(sql, params);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── GET /api/attendance/summary  (percentage per student per subject)
router.get('/summary', async (req, res) => {
  const { subject_id } = req.query;
  try {
    let where = subject_id ? `WHERE se.subject_id=${parseInt(subject_id)}` : '';
    const sql = `
      SELECT
        sub.name AS subject_name, sub.code,
        u.name   AS student_name, st.roll_number,
        COUNT(*)                                     AS total_classes,
        SUM(CASE WHEN a.status='present' THEN 1 ELSE 0 END) AS present_count,
        ROUND(100.0 * SUM(CASE WHEN a.status='present' THEN 1 ELSE 0 END) / COUNT(*), 2) AS percentage
      FROM attendance a
      JOIN sessions se  ON a.session_id=se.id
      JOIN students st  ON a.student_id=st.id
      JOIN users u      ON st.user_id=u.id
      JOIN subjects sub ON se.subject_id=sub.id
      ${where}
      GROUP BY sub.id, u.id, st.id
      ORDER BY sub.name, st.roll_number
    `;
    const result = await pool.query(sql);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── GET /api/attendance/sessions/:subjectId  (list past sessions)
router.get('/sessions/:subjectId', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT se.*, u.name AS teacher_name,
              COUNT(a.id) AS total_marked
       FROM sessions se
       JOIN users u ON se.teacher_id=u.id
       LEFT JOIN attendance a ON a.session_id=se.id
       WHERE se.subject_id=$1
       GROUP BY se.id, u.name
       ORDER BY se.date DESC`,
      [req.params.subjectId]
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;