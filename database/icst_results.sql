-- Import this file in phpMyAdmin to recreate the lab database.
CREATE DATABASE IF NOT EXISTS icst_results
  CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE icst_results;

CREATE TABLE IF NOT EXISTS modules (
  code VARCHAR(10) NOT NULL PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  credits TINYINT UNSIGNED NOT NULL
);

CREATE TABLE IF NOT EXISTS students (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  marks TINYINT UNSIGNED NOT NULL CHECK (marks <= 100),
  module_code VARCHAR(10) NOT NULL DEFAULT 'HDIT 12103',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_students_module
    FOREIGN KEY (module_code) REFERENCES modules (code)
);

INSERT INTO modules (code, title, credits) VALUES
('HDIT 12103', 'Website Design and Development', 15),
('HDIT 12104', 'Database Systems', 15),
('HDIT 12105', 'Networking', 15)
ON DUPLICATE KEY UPDATE title=VALUES(title), credits=VALUES(credits);

INSERT INTO students (name, marks, module_code) VALUES
('Nimali', 78, 'HDIT 12103'),
('Kavin', 64, 'HDIT 12103'),
('Fathima', 91, 'HDIT 12103');
