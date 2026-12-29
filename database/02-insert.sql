USE icst_results;

INSERT INTO modules (code, title, credits) VALUES
('HDIT 12103', 'Website Design and Development', 15),
('HDIT 12104', 'Database Systems', 15),
('HDIT 12105', 'Networking', 15)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  credits = VALUES(credits);

INSERT INTO students (name, marks, module_code) VALUES
('Nimali', 78, 'HDIT 12103'),
('Kavin', 64, 'HDIT 12103'),
('Fathima', 91, 'HDIT 12103');
