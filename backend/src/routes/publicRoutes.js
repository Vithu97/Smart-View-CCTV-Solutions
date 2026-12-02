const express = require('express');
const { pool } = require('../db/pool');
const COMPANY_INFO = require('../config/company');

const router = express.Router();

router.get('/company', (_req, res) => {
  res.json(COMPANY_INFO);
});

router.get('/packages', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM packages WHERE is_active = 1 ORDER BY price ASC'
    );
    return res.json(rows);
  } catch (error) {
    console.error('Public packages error:', error);
    return res.status(500).json({ error: 'Failed to load CCTV packages.' });
  }
});

router.get('/products', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM products WHERE is_active = 1 ORDER BY created_at DESC'
    );
    return res.json(rows);
  } catch (error) {
    console.error('Public products error:', error);
    return res.status(500).json({ error: 'Failed to load CCTV products.' });
  }
});

router.get('/products/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM products WHERE id = ? AND is_active = 1 LIMIT 1',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    return res.json(rows[0]);
  } catch (error) {
    console.error('Public product detail error:', error);
    return res.status(500).json({ error: 'Failed to load product details.' });
  }
});

router.get('/announcements', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, title, message, priority, is_active, created_at, updated_at
       FROM announcements
       WHERE is_active = 1
       ORDER BY FIELD(priority, 'urgent', 'promo', 'info'), created_at DESC`
    );
    return res.json(rows);
  } catch (error) {
    console.error('Public announcements error:', error);
    return res.status(500).json({ error: 'Failed to load announcements.' });
  }
});

router.get('/slides', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM slides WHERE is_active = 1 ORDER BY sort_order ASC, created_at DESC'
    );
    return res.json(rows);
  } catch (error) {
    console.error('Public slides error:', error);
    return res.status(500).json({ error: 'Failed to load slideshow images.' });
  }
});

router.post('/quote-request', async (req, res) => {
  try {
    const {
      customer_name,
      customer_phone,
      customer_email,
      site_address,
      package_id,
      camera_count,
      system_type,
      scheduled_date,
      notes,
    } = req.body;

    if (!customer_name || !customer_phone || !site_address) {
      return res
        .status(400)
        .json({ error: 'Customer name, phone number, and site address are required.' });
    }

    let pkgName = null;
    let totalAmount = 0;
    let resolvedCameraCount = Number(camera_count || 4);

    if (package_id) {
      const [pkgs] = await pool.query('SELECT id, name, price, cameras_count FROM packages WHERE id = ?', [
        package_id,
      ]);
      if (pkgs.length > 0) {
        pkgName = pkgs[0].name;
        totalAmount = Number(pkgs[0].price);
        if (!camera_count) {
          resolvedCameraCount = Number(pkgs[0].cameras_count);
        }
      }
    }

    const [result] = await pool.query(
      `INSERT INTO installations
       (customer_name, customer_phone, customer_email, site_address, package_id, package_name, camera_count, system_type, status, scheduled_date, total_amount, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?)`,
      [
        customer_name.trim(),
        customer_phone.trim(),
        customer_email?.trim() || null,
        site_address.trim(),
        package_id || null,
        pkgName,
        resolvedCameraCount,
        system_type?.trim() || 'IP PoE / NVR',
        scheduled_date || null,
        totalAmount,
        notes?.trim() || null,
      ]
    );

    return res.status(201).json({
      id: result.insertId,
      message: 'Installation quote request submitted successfully.',
    });
  } catch (error) {
    console.error('Quote request error:', error);
    return res.status(500).json({ error: 'Failed to submit installation request.' });
  }
});

router.post('/inquiries', async (req, res) => {
  try {
    const { name, phone, email, subject, message } = req.body;
    if (!name || !phone || !subject || !message) {
      return res
        .status(400)
        .json({ error: 'Name, phone, subject, and message are required.' });
    }

    const [result] = await pool.query(
      `INSERT INTO inquiries (name, phone, email, subject, message, status)
       VALUES (?, ?, ?, ?, ?, 'New')`,
      [name.trim(), phone.trim(), email?.trim() || null, subject.trim(), message.trim()]
    );

    return res.status(201).json({
      id: result.insertId,
      message: 'Your inquiry has been sent to SmartView Cctv Solution.',
    });
  } catch (error) {
    console.error('Public inquiry error:', error);
    return res.status(500).json({ error: 'Failed to send inquiry.' });
  }
});

module.exports = router;
