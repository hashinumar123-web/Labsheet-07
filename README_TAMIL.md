# HDIT 12103 - Lab Sheet 07 (MySQL + XAMPP)

இந்த project-ல் Lab Sheet 07-ன் முக்கிய Core tasks மற்றும் கூடுதல் Challenge features சேர்க்கப்பட்டுள்ளன.

## முதலில் செய்ய வேண்டியது

1. XAMPP install செய்து Control Panel-ல் **Apache** மற்றும் **MySQL** இரண்டையும் Start செய்யவும்.
2. Browser-ல் `http://localhost/phpmyadmin` open செய்யவும்.
3. `database/01-create.sql` file-ன் SQL-ஐ phpMyAdmin SQL tab-ல் run செய்யவும்.
4. `database/02-insert.sql` file-ன் SQL-ஐ `icst_results` database-ன் SQL tab-ல் run செய்யவும்.
5. `database/03-user.sql`-ல் உள்ள `CHANGE_THIS_TO_YOUR_DATABASE_PASSWORD` என்பதை நீங்களே தேர்ந்தெடுக்கும் password-ஆக மாற்றி, phpMyAdmin-ல் run செய்யவும்.
6. Project root-ல் `.env.example`-ஐ copy செய்து `.env` என்று பெயர் மாற்றவும். அதே password-ஐ `DB_PASSWORD` value-ஆக இடவும்.
7. VS Code-ல் இந்த folder-ஐ open செய்து Terminal-ல்:
   ```bash
   npm install
   npm run dev
   ```
8. Browser-ல் `http://localhost:3000` open செய்யவும்.

> `.env` password-ஐ யாரிடமும் பகிர வேண்டாம். `.gitignore` காரணமாக அது Git-ல் சேராது. `node_modules` folder ZIP-ல் சேர்க்கப்படவில்லை; `npm install` அதை உருவாக்கும்.

## Project structure

```text
results-api-mysql/
├── database/
│   ├── 01-create.sql
│   ├── 02-insert.sql
│   ├── 03-user.sql
│   └── icst_results.sql
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── routes/
│   ├── students.js
│   └── modules.js
├── utils/
│   └── grade.js
├── .env.example
├── .gitignore
├── db.js
├── package.json
├── server.js
└── README_TAMIL.md
```

## Included API endpoints

| Method | URL | Purpose |
|---|---|---|
| GET | `/api/students` | எல்லா மாணவர்களையும் பெறுதல் |
| GET | `/api/students?minMarks=70` | 70 அல்லது அதற்கு மேல் |
| GET | `/api/students?sort=marks&order=desc` | Marks அடிப்படையில் sort |
| GET | `/api/students/summary` | Count, average, highest, passed |
| GET | `/api/students/:id` | ஒரு மாணவரைப் பெறுதல் |
| GET | `/api/students/search?name=Nimali` | பாதுகாப்பான பெயர் search |
| POST | `/api/students` | புதிய மாணவர் சேர்த்தல் |
| PUT | `/api/students/:id` | மாணவர் விவரங்களை மாற்றுதல் |
| DELETE | `/api/students/:id` | மாணவரை நீக்குதல் |
| GET | `/api/modules` | Modules பட்டியல் |
| GET | `/api/modules-summary` | ஒவ்வொரு module-க்கும் மாணவர் எண்ணிக்கை, சராசரி |

## Lab task answers / observations

### Task 2 - Look around
- Database server name/version: உங்கள் phpMyAdmin Home page-ல் `Database server` பகுதியில் காட்டப்படும் உண்மையான version-ஐ இங்கே எழுதவும். XAMPP version-ஐ வைத்து ஊகிக்க வேண்டாம்.
- MySQL stop செய்தபின் phpMyAdmin refresh செய்தால் database connection error வரும் (பொதுவாக `mysqli::real_connect()` / `HY000/2002`). MySQL மீண்டும் Start செய்தால் சரியாகும்.

### Task 3.1 - Let the database say no
1. `marks = 150`: `CHECK (marks <= 100)` constraint காரணமாக reject ஆகும்.
2. marks கொடுக்காமல் insert: `marks` NOT NULL; default இல்லை. Reject ஆகும்.
3. name = NULL: `name` NOT NULL என்பதால் reject ஆகும்.
4. அதே module primary key மீண்டும் insert: duplicate primary key error.
5. `module_code = 'XYZ99999'`: modules table-ல் அந்த code இல்லாததால் foreign key error.
- Database validation முக்கியம்: API validation தவறினாலும் database தவறான data சேமிக்கப்படுவதைத் தடுக்கிறது. மற்ற வழிகளில் database-ஐ அணுகும் programs-க்கும் அதே விதிகள் பொருந்தும்.

### Task 4.1 - SQL queries
```sql
-- 1. Students with 70 or more
SELECT name, marks FROM students WHERE marks >= 70;

-- 2. Top two
SELECT name, marks FROM students ORDER BY marks DESC LIMIT 2;

-- 3. Count, average, highest and passed
SELECT COUNT(*) AS count, ROUND(AVG(marks), 1) AS average,
       MAX(marks) AS highest, SUM(marks >= 40) AS passed
FROM students;

-- 4. Each student and module title
SELECT s.name, s.marks, m.title
FROM students s JOIN modules m ON s.module_code = m.code;

-- 5. Every module and student count
SELECT m.title, COUNT(s.id) AS students
FROM modules m
LEFT JOIN students s ON s.module_code = m.code
GROUP BY m.code, m.title;
```

Expected initial results: `Nimali 78`, `Fathima 91`; top two `Fathima 91`, `Nimali 78`; summary `3, 77.7, 91, 3`; module counts `3, 0, 0`.

### Task 4.2 - Change and remove
```sql
UPDATE students SET marks = 82 WHERE name = 'Kavin';
SELECT id, name, marks FROM students WHERE name = 'Kavin';

INSERT INTO students (name, marks, module_code)
VALUES ('Sanduni', 58, 'HDIT 12104');

SELECT m.title, COUNT(s.id) AS students
FROM modules m LEFT JOIN students s ON s.module_code = m.code
GROUP BY m.code, m.title;

-- Find Sanduni's actual id first, then replace 0 with that id:
SELECT id, name FROM students WHERE name = 'Sanduni';
DELETE FROM students WHERE id = 0;

UPDATE students SET marks = 64 WHERE name = 'Kavin';
```
`WHERE id = ...` is safer because ID uniquely identifies one row. A name may be shared by multiple students.

### Task 4.3 - Challenge SQL
```sql
-- Average per module; NULL means no student marks are available
SELECT m.title, AVG(s.marks) AS average_marks
FROM modules m LEFT JOIN students s ON s.module_code = m.code
GROUP BY m.code, m.title;

-- Lowest marks
SELECT name, marks FROM students ORDER BY marks ASC LIMIT 1;
```
A module that still has students cannot be deleted because the foreign key protects the related student records.

### Task 6 - API and Postman
The API is implemented in `routes/students.js`. Use the endpoint list above. To test the lab's Postman sequence:
1. GET `/api/students`
2. GET `/api/students?minMarks=70`
3. GET `/api/students/summary`
4. GET `/api/students/2` (use Kavin's actual ID)
5. GET `/api/students/99`
6. POST `/api/students` with `{"name":"Tharindu","marks":35}`
7. POST with `{"name":"   ","marks":150}`
8. POST with `{}`
9. POST with `{"name":"Zero","marks":0}`
10. DELETE `/api/students/<Zero actual id>`
11. Repeat the same DELETE
12. GET `/api/students/summary`
13. POST with invalid JSON body to confirm 400 response.

Tharindu's ID and `created_at` are generated by your local MySQL server, so record the actual values shown in phpMyAdmin. Do not copy a made-up ID or timestamp into your submission. If you edit his marks to 45, the API grade should become `C`.

### Task 7 - SQL injection
- Unsafe SQL joins user text directly into the SQL statement. Input `x' OR '1'='1` makes the condition always true and can return every row.
- The safe route uses `pool.execute("... WHERE name = ?", [name])`. The user input is treated as a value, not SQL code.
- The project contains only the safe version.

### Task 8 - Full-stack test
The web page supports adding, editing, removing, sorting and searching students. It shows grade, module title, overall summary and module summary. Use the checklist:
- Open `http://localhost:3000`; initial students and summary should appear.
- Add Dilani with 88; confirm it appears in phpMyAdmin.
- Change Dilani marks to 95 in phpMyAdmin and reload; grade should show A+.
- Restart Node; saved students should remain.
- Try empty name and marks 150; validation messages should appear.
- Add a student name `<b>Hi</b>`; it should display as text, not bold HTML.
- Remove test students; they should disappear from the database.
- Stop MySQL and reload; the page should show a connection message.
- Export database: phpMyAdmin → `icst_results` → Export → Quick → SQL. Save as `database/icst_results.sql` (a starter export file is already included; replace it with your own live export before final submission if required).

### Self-check questions
1. A database keeps data after restart, supports multiple users, and validates data.
2. Primary key uniquely identifies a row (for example `students.id`). Foreign key links to another table's primary key (`students.module_code` → `modules.code`).
3. `TINYINT UNSIGNED` stores a numeric value from 0 to 255 and supports numeric checks/calculations. `VARCHAR` stores text.
4. `SELECT name, marks FROM students WHERE marks < 40 ORDER BY marks ASC;`
5. JOIN combines matching rows from related tables. LEFT JOIN also keeps every row from the left table when no matching right-side row exists.
6. `DELETE FROM students;` removes every student. Use a SELECT with the same WHERE condition first, then DELETE with a specific WHERE.
7. Least privilege means giving an account only the permissions it needs. `results_app` receives SELECT, INSERT, UPDATE and DELETE on `icst_results` only.
8. `.env` keeps passwords out of source code. `.gitignore` prevents `.env` from being committed.
9. SQL injection happens when user input is treated as SQL code. A placeholder (`?`) and parameterised query keep input separate from SQL.
10. The browser must not connect directly to MySQL because database credentials would be exposed. It calls the API with fetch; the server securely communicates with MySQL.

## Git commits suggested by the lab sheet
```bash
git init
git add .
git commit -m "Part 3 database schema and seed data"
git add .
git commit -m "Part 5 database application user"
git add .
git commit -m "Part 6 Express API with MySQL"
git add .
git commit -m "Part 7 SQL injection fixed"
git add .
git commit -m "Add web page"
```

**Before submitting:** replace the sample database export with your actual phpMyAdmin export, fill in your real Task 2 version and Task 6 ID/timestamp observations, and make sure `.env` is not included in the ZIP or GitHub.
