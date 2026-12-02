const express = require('express');
const { pool } = require('../db/pool');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/installations', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM installations
       WHERE customer_id = ? OR customer_email = ?
       ORDER BY created_at DESC`,
      [req.user.id, req.user.email]
    );
    return res.json(rows);
  } catch (error) {
    console.error('Customer installations error:', error);
    return res.status(500).json({ error: 'Failed to load your installations.' });
  }
});

router.post('/installations', async (req, res) => {
  try {
    const {
      site_address,
      package_id,
      camera_count,
      system_type,
      scheduled_date,
      notes,
      customer_phone,
    } = req.body;

    if (!site_address) {
      return res.status(400).json({ error: 'Site address is required.' });
    }

    const [userRows] = await pool.query(
      'SELECT id, name, email, phone FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );
    const user = userRows[0];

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

    const phoneToUse = customer_phone?.trim() || user?.phone || 'Not provided';

    const [result] = await pool.query(
      `INSERT INTO installations
       (customer_id, customer_name, customer_phone, customer_email, site_address, package_id, package_name, camera_count, system_type, status, scheduled_date, total_amount, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?)`,
      [
        req.user.id,
        user?.name || req.user.name,
        phoneToUse,
        user?.email || req.user.email,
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

    const [created] = await pool.query('SELECT * FROM installations WHERE id = ?', [
      result.insertId,
    ]);
    return res.status(201).json(created[0]);
  } catch (error) {
    console.error('Customer create installation error:', error);
    return res.status(500).json({ error: 'Failed to submit installation request.' });
  }
});

router.get('/inquiries', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM inquiries
       WHERE customer_id = ? OR email = ?
       ORDER BY created_at DESC`,
      [req.user.id, req.user.email]
    );
    return res.json(rows);
  } catch (error) {
    console.error('Customer inquiries error:', error);
    return res.status(500).json({ error: 'Failed to load your support inquiries.' });
  }
});

router.post('/inquiries', async (req, res) => {
  try {
    const { subject, message, phone } = req.body;
    if (!subject || !message) {
      return res.status(400).json({ error: 'Subject and message are required.' });
    }

    const [userRows] = await pool.query(
      'SELECT name, email, phone FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );
    const user = userRows[0];

    const [result] = await pool.query(
      `INSERT INTO inquiries (customer_id, name, phone, email, subject, message, status)
       VALUES (?, ?, ?, ?, ?, ?, 'New')`,
      [
        req.user.id,
        user?.name || req.user.name,
        phone?.trim() || user?.phone || 'Not provided',
        user?.email || req.user.email,
        subject.trim(),
        message.trim(),
      ]
    );

    const [created] = await pool.query('SELECT * FROM inquiries WHERE id = ?', [
      result.insertId,
    ]);
    return res.status(201).json(created[0]);
  } catch (error) {
    console.error('Customer create inquiry error:', error);
    return res.status(500).json({ error: 'Failed to submit inquiry.' });
  }
});

module.exports = router;
