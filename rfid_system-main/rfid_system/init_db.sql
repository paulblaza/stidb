-- init_db.sql
CREATE DATABASE IF NOT EXISTS smarttap CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE smarttap;

-- Users (for authentication)
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(128) NOT NULL,
  role ENUM('admin','teacher','security') NOT NULL DEFAULT 'security',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Students
CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_number VARCHAR(64) NOT NULL UNIQUE,
  full_name VARCHAR(128) NOT NULL,
  grade VARCHAR(8),
  section VARCHAR(64),
  nfc_tag VARCHAR(64) UNIQUE,
  parent_phone VARCHAR(32),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Devices (readers)
CREATE TABLE devices (
  id VARCHAR(64) PRIMARY KEY,
  label VARCHAR(128) NOT NULL,
  location VARCHAR(128),
  last_seen DATETIME NULL
);

-- Logs (entry/exit)
CREATE TABLE logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NULL,
  student_number VARCHAR(64),
  student_name VARCHAR(128),
  device_id VARCHAR(64),
  direction ENUM('in','out') NOT NULL,
  timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE SET NULL
);

-- sample admin (change password!)
-- Use PHP password_hash('yourPassword', PASSWORD_DEFAULT) output or replace with a hash generated securely.
-- Example hash for password "admin" (DO NOT USE IN PRODUCTION) below is just an example:
INSERT INTO users (username, password_hash, full_name, role)
VALUES ('admin', '$2y$10$exampleReplaceWithRealHashstringxxxxxxxxxxxxxxxxxxxxxxxx', 'System Admin', 'admin');

-- index helpers
CREATE INDEX idx_logs_student ON logs(student_id);
CREATE INDEX idx_logs_time ON logs(timestamp);
