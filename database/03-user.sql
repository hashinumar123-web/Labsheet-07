-- Change the password before running this script.
-- Run in phpMyAdmin while connected as the local root account.
CREATE USER IF NOT EXISTS 'results_app'@'127.0.0.1'
  IDENTIFIED BY 'CHANGE_THIS_TO_YOUR_DATABASE_PASSWORD';

GRANT SELECT, INSERT, UPDATE, DELETE
  ON icst_results.* TO 'results_app'@'127.0.0.1';

FLUSH PRIVILEGES;
