import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET /api/modules
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    "SELECT code, title, credits FROM modules ORDER BY code"
  );
  res.json(rows);
});

// GET /api/modules-summary - LEFT JOIN includes modules with no students
router.get("/summary", async (req, res) => {
  const [rows] = await pool.query(
    `SELECT m.code, m.title,
            COUNT(s.id) AS student_count,
            ROUND(AVG(s.marks), 1) AS average_marks
     FROM modules m
     LEFT JOIN students s ON s.module_code = m.code
     GROUP BY m.code, m.title
     ORDER BY m.code`
  );
  res.json(rows.map(row => ({
    ...row,
    student_count: Number(row.student_count),
    average_marks: row.average_marks === null ? null : Number(row.average_marks)
  })));
});

export default router;
