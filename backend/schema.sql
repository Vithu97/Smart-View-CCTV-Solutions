-- SmartView Cctv Solution - MySQL Database Schema
-- Company: SmartView Cctv Solution | Chavakachcheri | 078 8939 927
-- Email: smartviewcctvsolution07@gmail.com

CREATE DATABASE IF NOT EXISTS smartview_cctv
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE smartview_cctv;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(30) DEFAULT NULL,
  address VARCHAR(255) DEFAULT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'customer') NOT NULL DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS packages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT 'Home Security',
  cameras_count INT NOT NULL DEFAULT 4,
  resolution VARCHAR(50) NOT NULL DEFAULT '4MP / 2K',
  storage VARCHAR(80) NOT NULL DEFAULT '1TB Surveillance HDD',
  price DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  warranty_months INT NOT NULL DEFAULT 24,
  description TEXT,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS installations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NULL,
  customer_name VARCHAR(120) NOT NULL,
  customer_phone VARCHAR(30) NOT NULL,
  customer_email VARCHAR(160) DEFAULT NULL,
  site_address VARCHAR(255) NOT NULL,
  package_id INT NULL,
  package_name VARCHAR(150) DEFAULT NULL,
  camera_count INT NOT NULL DEFAULT 4,
  system_type VARCHAR(100) NOT NULL DEFAULT 'IP PoE / NVR',
  status ENUM('Pending', 'Site Survey', 'In Progress', 'Completed', 'Maintenance') NOT NULL DEFAULT 'Pending',
  scheduled_date DATE NULL,
  total_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_installations_customer FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_installations_package FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS announcements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  priority ENUM('info', 'promo', 'urgent') NOT NULL DEFAULT 'info',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_announcements_user FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS inquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NULL,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  email VARCHAR(160) DEFAULT NULL,
  subject VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  status ENUM('New', 'Contacted', 'Resolved') NOT NULL DEFAULT 'New',
  admin_reply TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_inquiries_customer FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE SET NULL
);
