const express  = require('express');
const PDFDoc   = require('pdfkit');
const ExcelJS  = require('exceljs');
const pool     = require('../config/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

async function fetchSummary(subjectId) {
  const where = subjectId ? `WHERE se.subject_id=${parseInt(subjectId)}` : '';
  const sql = `
    SELECT sub.name AS subject_name, sub.code,
           u.name AS student_name, st.roll_number,
           COUNT(*) AS total_classes,
           SUM(CASE WHEN a.status='present' THEN 1 ELSE 0 END) AS present_count,
           ROUND(100.0*SUM(CASE WHEN a.status='present' THEN 1 ELSE 0 END)/COUNT(*),2) AS percentage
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
  return result.rows;
}

// ── GET /api/export/pdf?subject_id=X
router.get('/pdf', async (req, res) => {
  try {
    const rows = await fetchSummary(req.query.subject_id);
    const doc  = new PDFDoc({ margin: 40 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="attendance_report.pdf"');
    doc.pipe(res);

    // Header
    doc.fontSize(20).fillColor('#1a237e').text('Attendance Report', { align: 'center' });
    doc.fontSize(10).fillColor('#555').text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
    doc.moveDown();

    // Table header
    const cols = [30, 130, 240, 330, 400, 470];
    const headers = ['Roll No', 'Student', 'Subject', 'Total', 'Present', '%'];
    doc.fontSize(9).fillColor('white');
    doc.rect(30, doc.y, 530, 18).fill('#1a237e');
    headers.forEach((h, i) => doc.fillColor('white').text(h, cols[i], doc.y - 14, { width: 90 }));
    doc.moveDown(0.3);

    let rowY = doc.y;
    rows.forEach((r, idx) => {
      if (rowY > 720) { doc.addPage(); rowY = 40; }
      const bg = idx % 2 === 0 ? '#f5f5f5' : 'white';
      doc.rect(30, rowY, 530, 16).fill(bg);
      doc.fontSize(8).fillColor('#222');
      [r.roll_number, r.student_name, r.subject_name, r.total_classes, r.present_count, `${r.percentage}%`]
        .forEach((v, i) => doc.text(String(v ?? ''), cols[i], rowY + 3, { width: 90 }));
      rowY += 16;
    });

    doc.end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/export/excel?subject_id=X
router.get('/excel', async (req, res) => {
  try {
    const rows     = await fetchSummary(req.query.subject_id);
    const workbook = new ExcelJS.Workbook();
    const sheet    = workbook.addWorksheet('Attendance Report');

    sheet.columns = [
      { header: 'Roll No',       key: 'roll_number',    width: 14 },
      { header: 'Student Name',  key: 'student_name',   width: 24 },
      { header: 'Subject',       key: 'subject_name',   width: 24 },
      { header: 'Subject Code',  key: 'code',           width: 14 },
      { header: 'Total Classes', key: 'total_classes',  width: 16 },
      { header: 'Present',       key: 'present_count',  width: 12 },
      { header: 'Absent',        key: 'absent',         width: 12 },
      { header: 'Percentage',    key: 'percentage',     width: 14 },
    ];

    // Style header row
    sheet.getRow(1).eachCell(cell => {
      cell.fill   = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1A237E' } };
      cell.font   = { color: { argb: 'FFFFFFFF' }, bold: true };
      cell.alignment = { horizontal: 'center' };
    });

    rows.forEach(r => {
      const absent = r.total_classes - r.present_count;
      const row = sheet.addRow({ ...r, absent, percentage: `${r.percentage}%` });
      if (parseFloat(r.percentage) < 75) {
        row.getCell('percentage').font = { color: { argb: 'FFCC0000' }, bold: true };
      }
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="attendance_report.xlsx"');
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;