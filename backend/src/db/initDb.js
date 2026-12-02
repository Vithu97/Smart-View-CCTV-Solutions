require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const { dbConfig } = require('./pool');

async function initializeDatabase() {
  const { database, ...serverConfig } = dbConfig;
  const connection = await mysql.createConnection({
    ...serverConfig,
    multipleStatements: true,
  });

  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
    );
    await connection.query(`USE \`${database}\`;`);

    await connection.query(`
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
        image_url LONGTEXT DEFAULT NULL,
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

      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        category VARCHAR(80) NOT NULL DEFAULT 'CCTV Camera',
        brand VARCHAR(80) DEFAULT 'Hikvision',
        model_number VARCHAR(80) DEFAULT NULL,
        price DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        warranty_months INT NOT NULL DEFAULT 24,
        specs TEXT,
        description TEXT,
        image_url LONGTEXT DEFAULT NULL,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS slides (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(150) NOT NULL,
        subtitle VARCHAR(255) DEFAULT NULL,
        badge VARCHAR(80) DEFAULT 'Featured',
        image_url LONGTEXT NOT NULL,
        sort_order INT NOT NULL DEFAULT 0,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      );
    `);

    const [pkgImageCol] = await connection.query(
      "SHOW COLUMNS FROM packages LIKE 'image_url'"
    );
    if (pkgImageCol.length === 0) {
      await connection.query(
        'ALTER TABLE packages ADD COLUMN image_url LONGTEXT DEFAULT NULL AFTER description'
      );
    }

    const adminEmail = process.env.ADMIN_EMAIL || 'smartviewcctvsolution07@gmail.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';

    const [existingAdmins] = await connection.query(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [adminEmail]
    );

    let adminId;
    if (existingAdmins.length === 0) {
      const adminHash = await bcrypt.hash(adminPassword, 10);
      const [adminResult] = await connection.query(
        'INSERT INTO users (name, email, phone, address, password_hash, role) VALUES (?, ?, ?, ?, ?, ?)',
        [
          'Mr. V.Vithursan (Admin)',
          adminEmail,
          '078 8939 927',
          'Chavakachcheri',
          adminHash,
          'admin',
        ]
      );
      adminId = adminResult.insertId;
    } else {
      adminId = existingAdmins[0].id;
    }

    const [existingCustomer] = await connection.query(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      ['customer@smartview.lk']
    );
    let sampleCustomerId;
    if (existingCustomer.length === 0) {
      const customerHash = await bcrypt.hash('Customer@123', 10);
      const [custResult] = await connection.query(
        'INSERT INTO users (name, email, phone, address, password_hash, role) VALUES (?, ?, ?, ?, ?, ?)',
        [
          'K. Senthuran',
          'customer@smartview.lk',
          '077 456 7890',
          'Station Road, Chavakachcheri',
          customerHash,
          'customer',
        ]
      );
      sampleCustomerId = custResult.insertId;
    } else {
      sampleCustomerId = existingCustomer[0].id;
    }

    const [[{ pkgCount }]] = await connection.query(
      'SELECT COUNT(*) AS pkgCount FROM packages'
    );
    let firstPackageId = null;
    if (pkgCount === 0) {
      const [pkgRes] = await connection.query(
        `INSERT INTO packages (name, category, cameras_count, resolution, storage, price, warranty_months, description, is_active) VALUES
        ('Starter Home 4-Cam HD Kit', 'Home Security', 4, '2MP Full HD ColorVU', '1TB Surveillance HDD', 68500.00, 24, '4 Full-Color Night Vision cameras, 4CH DVR, 1TB HDD, mobile app setup, and clean cabling across Chavakachcheri.', 1),
        ('Pro Business 8-Cam IP PoE', 'Commercial', 8, '4MP 2K IP PoE', '2TB Surveillance HDD', 148000.00, 36, '8 weatherproof IP67 PoE dome & bullet cameras, 8CH NVR, 2TB HDD, motion alerts, and remote desktop/mobile viewing.', 1),
        ('Enterprise 16-Cam Warehouse', 'Industrial', 16, '5MP Ultra HD AI', '4TB Surveillance HDD', 285000.00, 36, '16 AI human/vehicle detection cameras, 16CH NVR, 4TB HDD, UPS backup ready, and priority on-site support.', 1),
        ('Smart Wi-Fi PTZ Dual Pack', 'Smart Wi-Fi', 2, '3MP Pan/Tilt + Two-Way Audio', '256GB MicroSD (2x 128GB)', 39500.00, 12, 'Quick wireless installation with 360-degree tracking, siren alarm, and cloud/SD recording.', 1)`
      );
      firstPackageId = pkgRes.insertId;
    } else {
      const [pkgs] = await connection.query('SELECT id FROM packages ORDER BY id ASC LIMIT 1');
      firstPackageId = pkgs[0]?.id || null;
    }

    const [[{ annCount }]] = await connection.query(
      'SELECT COUNT(*) AS annCount FROM announcements'
    );
    if (annCount === 0) {
      await connection.query(
        `INSERT INTO announcements (title, message, priority, is_active, created_by) VALUES
        ('Free Site Survey in Chavakachcheri & Jaffna Peninsula', 'Book any 4-camera or 8-camera CCTV package this month and receive a complimentary on-site security assessment and mobile app setup. Call 078 8939 927.', 'promo', 1, ?),
        ('24/7 Annual Maintenance & NVR Health Check', 'Existing SmartView Cctv Solution customers can schedule HDD health checks, lens cleaning, and firmware updates directly from the Customer Dashboard.', 'info', 1, ?),
        ('Monsoon Surge Protection Advisory', 'We recommend adding surge protectors for outdoor PoE switches during heavy rains. Contact Mr. V.Jathursan (GM) for rapid support.', 'urgent', 1, ?)`,
        [adminId, adminId, adminId]
      );
    }

    const [[{ instCount }]] = await connection.query(
      'SELECT COUNT(*) AS instCount FROM installations'
    );
    if (instCount === 0) {
      await connection.query(
        `INSERT INTO installations (customer_id, customer_name, customer_phone, customer_email, site_address, package_id, package_name, camera_count, system_type, status, scheduled_date, total_amount, notes) VALUES
        (?, 'K. Senthuran', '077 456 7890', 'customer@smartview.lk', 'Station Road, Chavakachcheri', ?, 'Starter Home 4-Cam HD Kit', 4, 'ColorVU HD DVR', 'Completed', CURDATE(), 68500.00, 'Installed 2 outdoor bullet + 2 indoor dome cameras. Mobile app configured on 2 phones.'),
        (?, 'K. Senthuran', '077 456 7890', 'customer@smartview.lk', 'Main Street Shop, Chavakachcheri', ?, 'Pro Business 8-Cam IP PoE', 8, 'IP PoE / NVR', 'In Progress', DATE_ADD(CURDATE(), INTERVAL 2 DAY), 148000.00, 'Cabling complete; NVR rack mounting scheduled.'),
        (NULL, 'M. Thirukumaran', '076 221 9088', 'thiru.traders@example.com', 'Kandy Road, Meesalai', ?, 'Enterprise 16-Cam Warehouse', 16, 'AI IP NVR', 'Site Survey', DATE_ADD(CURDATE(), INTERVAL 4 DAY), 285000.00, 'Warehouse perimeter & loading bay survey scheduled.')`,
        [sampleCustomerId, firstPackageId, sampleCustomerId, firstPackageId, firstPackageId]
      );
    }

    const [[{ inqCount }]] = await connection.query(
      'SELECT COUNT(*) AS inqCount FROM inquiries'
    );
    if (inqCount === 0) {
      await connection.query(
        `INSERT INTO inquiries (customer_id, name, phone, email, subject, message, status, admin_reply) VALUES
        (?, 'K. Senthuran', '077 456 7890', 'customer@smartview.lk', 'Add 2 extra cameras to shop NVR', 'Hi, can we upgrade my shop setup with 2 extra night-vision cameras near the back gate?', 'Contacted', 'Thank you! Our team will inspect the rear gate during your scheduled visit.')`,
        [sampleCustomerId]
      );
    }

    const [[{ prodCount }]] = await connection.query(
      'SELECT COUNT(*) AS prodCount FROM products'
    );
    if (prodCount === 0) {
      await connection.query(
        `INSERT INTO products (name, category, brand, model_number, price, warranty_months, specs, description, is_active) VALUES
        ('4MP ColorVu Bullet IP Camera', 'IP Camera', 'Hikvision', 'DS-2CD1047G2-LU', 19500.00, 24, '4MP 2K Resolution | 24/7 Full-Color Night Vision | Built-in Mic | IP67 Weatherproof | PoE', 'High-clarity outdoor bullet camera with warm supplemental lighting for vivid color video even in low light.', 1),
        ('2MP Indoor Dome HD Camera', 'HD Camera', 'Hikvision', 'DS-2CE76D0T-EXIPF', 7800.00, 24, '1080p Full HD | 20m Smart IR Night Vision | 2.8mm Wide Lens | Compact Indoor Dome', 'Reliable indoor dome camera ideal for homes, offices, and retail counters.', 1),
        ('8-Channel PoE NVR Recorder', 'NVR / DVR', 'Hikvision', 'DS-7608NI-Q1/8P', 38500.00, 36, '8 PoE Ports | Up to 8MP Recording | H.265+ Compression | HDMI/VGA Output | Mobile App Ready', 'Plug-and-play 8-channel Network Video Recorder with built-in PoE switch and remote mobile playback.', 1),
        ('4G Solar PTZ Smart Camera', 'Solar / Wi-Fi', 'EZVIZ / Dahua', 'SC-4G-PTZ360', 29500.00, 12, '3MP QHD | Solar Panel + Battery | 355° Pan / 90° Tilt | 4G SIM Support | Two-Way Audio', 'Wire-free solar-powered 4G camera for farms, construction sites, and remote gates without Wi-Fi.', 1)`
      );
    }

    console.log(`MySQL database "${database}" initialized successfully.`);
  } finally {
    await connection.end();
  }
}

if (require.main === module) {
  initializeDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Database initialization failed:', err.message || err.code || err);
      process.exit(1);
    });
}

module.exports = { initializeDatabase };
