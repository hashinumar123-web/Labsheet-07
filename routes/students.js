import { Router } from "express";
import { pool } from "../db.js";
import { getGrade } from "../utils/grade.js";

const router = Router();
const withGrade = (student) => ({
  ...student,
  marks: Number(student.marks),
  grade: getGrade(Number(student.marks))
});

function validateStudent(body) {
  const errors = [];
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const marks = Number(body.marks);

  if (name === "") errors.push("Name is required.");
  else if (name.length > 50) errors.push("Name must be 50 characters or fewer.");

  if (body.marks === undefined || body.marks === "" || Number.isNaN(marks)) {
    errors.push("Marks must be a number.");
  } else if (!Number.isInteger(marks) || marks < 0 || marks > 100) {
    errors.push("Marks must be between 0 and 100.");
  }

  return { errors, name, marks };
}

// GET /api/students and optional filters/sort
router.get("/", async (req, res) => {
  const minRaw = req.query.minMarks ?? "0";
  const min = Number(minRaw);
  if (!Number.isFinite(min) || min < 0 || min > 100) {
    return res.status(400).json({ error: "minMarks must be between 0 and 100." });
  }

  // Column names cannot be parameterised. Use a fixed allow-list.
  const sortColumns = { id: "s.id", marks: "s.marks", name: "s.name" };
  const sortColumn = sortColumns[String(req.query.sort ?? "id")] ?? "s.id";
  const direction = String(req.query.order ?? "asc").toLowerCase() === "desc" ? "DESC" : "ASC";

  const [rows] = await pool.execute(
    `SELECT s.id, s.name, s.marks, s.module_code, m.title AS module_title, s.created_at
     FROM students s
     JOIN modules m ON s.module_code = m.code
     WHERE s.marks >= ?
     ORDER BY ${sortColumn} ${direction}`,
    [min]
  );
  res.json(rows.map(withGrade));
});

// GET /api/students/summary
router.get("/summary", async (req, res) => {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS count,
            ROUND(AVG(marks), 1) AS average,
            MAX(marks) AS highest,
            SUM(marks >= 40) AS passed
     FROM students`
  );
  const s = rows[0];
  res.json({
    count: Number(s.count),
    average: Number(s.average ?? 0),
    highest: Number(s.highest ?? 0),
    passed: Number(s.passed ?? 0)
  });
});

// GET /api/students/search?name=Nimali (safe parameterised query)
router.get("/search", async (req, res) => {
  const name = String(req.query.name ?? "");
  const [rows] = await pool.execute(
    `SELECT s.id, s.name, s.marks, s.module_code, m.title AS module_title, s.created_at
     FROM students s JOIN modules m ON s.module_code = m.code
     WHERE s.name = ?`,
    [name]
  );
  res.json(rows.map(withGrade));
});

// GET /api/students/:id
router.get("/:id", async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT s.id, s.name, s.marks, s.module_code, m.title AS module_title, s.created_at
     FROM students s JOIN modules m ON s.module_code = m.code
     WHERE s.id = ?`,
    [req.params.id]
  );
  if (rows.length === 0) return res.status(404).json({ error: "Student not found" });
  res.json(withGrade(rows[0]));
});

// POST /api/students
router.post("/", async (req, res) => {
  const { errors, name, marks } = validateStudent(req.body ?? {});
  if (errors.length) return res.status(400).json({ errors });

  const moduleCode = req.body.module_code || "HDIT 12103";
  try {
    const [result] = await pool.execute(
      "INSERT INTO students (name, marks, module_code) VALUES (?, ?, ?)",
      [name, marks, moduleCode]
    );
    const [rows] = await pool.execute(
      `SELECT s.id, s.name, s.marks, s.module_code, m.title AS module_title, s.created_at
       FROM students s JOIN modules m ON s.module_code = m.code WHERE s.id = ?`,
      [result.insertId]
    );
    res.status(201).json(withGrade(rows[0]));
  } catch (err) {
    if (err.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ error: "Please select a valid module." });
    }
    throw err;
  }
});

// PUT /api/students/:id
router.put("/:id", async (req, res) => {
  const { errors, name, marks } = validateStudent(req.body ?? {});
  if (errors.length) return res.status(400).json({ errors });

  const moduleCode = req.body.module_code || "HDIT 12103";
  try {
    const [result] = await pool.execute(
      "UPDATE students SET name = ?, marks = ?, module_code = ? WHERE id = ?",
      [name, marks, moduleCode, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Student not found" });
    }
    const [rows] = await pool.execute(
      `SELECT s.id, s.name, s.marks, s.module_code, m.title AS module_title, s.created_at
       FROM students s JOIN modules m ON s.module_code = m.code WHERE s.id = ?`,
      [req.params.id]
    );
    res.json(withGrade(rows[0]));
  } catch (err) {
    if (err.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ error: "Please select a valid module." });
    }
    throw err;
  }
});

// DELETE /api/students/:id
router.delete("/:id", async (req, res) => {
  const [result] = await pool.execute(
    "DELETE FROM students WHERE id = ?",
    [req.params.id]
  );
  if (result.affectedRows === 0) {
    return res.status(404).json({ error: "Student not found" });
  }
  res.status(204).end();
});

export default router;
