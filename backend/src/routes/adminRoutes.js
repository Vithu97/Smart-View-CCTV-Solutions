const fs = require('fs');
const path = require('path');
const express = require('express');
const { pool } = require('../db/pool');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, requireAdmin);

// Dashboard overview statistics
router.get('/stats', async (_req, res) => {
  try {
    const [[installStats]] = await pool.query(`
      SELECT
        COUNT(*) AS totalInstallations,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pendingInstallations,
        SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completedInstallations,
        COALESCE(SUM(total_amount), 0) AS totalValue
      FROM installations
    `);
    const [[pkgStats]] = await pool.query(
      'SELECT COUNT(*) AS totalPackages, SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) AS activePackages FROM packages'
    );
    const [[annStats]] = await pool.query(
      'SELECT COUNT(*) AS totalAnnouncements, SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) AS activeAnnouncements FROM announcements'
    );
    const [[inqStats]] = await pool.query(
      "SELECT COUNT(*) AS totalInquiries, SUM(CASE WHEN status = 'New' THEN 1 ELSE 0 END) AS newInquiries FROM inquiries"
    );
    const [[custStats]] = await pool.query(
      "SELECT COUNT(*) AS totalCustomers FROM users WHERE role = 'customer'"
    );
    const [[prodStats]] = await pool.query(
      'SELECT COUNT(*) AS totalProducts, SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) AS activeProducts FROM products'
    );

    return res.json({
      ...installStats,
      ...pkgStats,
      ...annStats,
      ...inqStats,
      ...custStats,
      ...prodStats,
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    return res.status(500).json({ error: 'Failed to load dashboard statistics.' });
  }
});

// ================= INSTALLATIONS CRUD =================
router.get('/installations', async (req, res) => {
  try {
    const { status, search } = req.query;
    const conditions = [];
    const params = [];

    if (status && status !== 'All') {
      conditions.push('status = ?');
      params.push(status);
    }

    if (search && search.trim()) {
      conditions.push(
        '(customer_name LIKE ? OR customer_phone LIKE ? OR site_address LIKE ? OR package_name LIKE ?)'
      );
      const q = `%${search.trim()}%`;
      params.push(q, q, q, q);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT * FROM installations ${whereClause} ORDER BY created_at DESC`,
      params
    );
    return res.json(rows);
  } catch (error) {
    console.error('Admin get installations error:', error);
    return res.status(500).json({ error: 'Failed to load installations.' });
  }
});

router.post('/installations', async (req, res) => {
  try {
    const {
      customer_id,
      customer_name,
      customer_phone,
      customer_email,
      site_address,
      package_id,
      package_name,
      camera_count,
      system_type,
      status,
      scheduled_date,
      total_amount,
      notes,
    } = req.body;

    if (!customer_name || !customer_phone || !site_address) {
      return res
        .status(400)
        .json({ error: 'Customer name, phone, and site address are required.' });
    }

    let resolvedPackageName = package_name || null;
    if (package_id && !resolvedPackageName) {
      const [pkgs] = await pool.query('SELECT name FROM packages WHERE id = ?', [package_id]);
      resolvedPackageName = pkgs[0]?.name || null;
    }

    const [result] = await pool.query(
      `INSERT INTO installations
       (customer_id, customer_name, customer_phone, customer_email, site_address, package_id, package_name, camera_count, system_type, status, scheduled_date, total_amount, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        customer_id || null,
        customer_name.trim(),
        customer_phone.trim(),
        customer_email?.trim() || null,
        site_address.trim(),
        package_id || null,
        resolvedPackageName,
        Number(camera_count || 4),
        system_type?.trim() || 'IP PoE / NVR',
        status || 'Pending',
        scheduled_date || null,
        Number(total_amount || 0),
        notes?.trim() || null,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM installations WHERE id = ?', [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Admin create installation error:', error);
    return res.status(500).json({ error: 'Failed to create installation record.' });
  }
});

router.put('/installations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      customer_name,
      customer_phone,
      customer_email,
      site_address,
      package_id,
      package_name,
      camera_count,
      system_type,
      status,
      scheduled_date,
      total_amount,
      notes,
    } = req.body;

    let resolvedPackageName = package_name || null;
    if (package_id && !resolvedPackageName) {
      const [pkgs] = await pool.query('SELECT name FROM packages WHERE id = ?', [package_id]);
      resolvedPackageName = pkgs[0]?.name || null;
    }

    const [result] = await pool.query(
      `UPDATE installations SET
        customer_name = ?,
        customer_phone = ?,
        customer_email = ?,
        site_address = ?,
        package_id = ?,
        package_name = ?,
        camera_count = ?,
        system_type = ?,
        status = ?,
        scheduled_date = ?,
        total_amount = ?,
        notes = ?
      WHERE id = ?`,
      [
        customer_name?.trim(),
        customer_phone?.trim(),
        customer_email?.trim() || null,
        site_address?.trim(),
        package_id || null,
        resolvedPackageName,
        Number(camera_count || 4),
        system_type?.trim() || 'IP PoE / NVR',
        status || 'Pending',
        scheduled_date ? String(scheduled_date).slice(0, 10) : null,
        Number(total_amount || 0),
        notes?.trim() || null,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Installation record not found.' });
    }

    const [rows] = await pool.query('SELECT * FROM installations WHERE id = ?', [id]);
    return res.json(rows[0]);
  } catch (error) {
    console.error('Admin update installation error:', error);
    return res.status(500).json({ error: 'Failed to update installation record.' });
  }
});

router.delete('/installations/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM installations WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Installation record not found.' });
    }
    return res.json({ message: 'Installation deleted successfully.' });
  } catch (error) {
    console.error('Admin delete installation error:', error);
    return res.status(500).json({ error: 'Failed to delete installation record.' });
  }
});

// ================= ANNOUNCEMENTS CRUD =================
router.get('/announcements', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM announcements ORDER BY created_at DESC');
    return res.json(rows);
  } catch (error) {
    console.error('Admin get announcements error:', error);
    return res.status(500).json({ error: 'Failed to load announcements.' });
  }
});

router.post('/announcements', async (req, res) => {
  try {
    const { title, message, priority, is_active } = req.body;
    if (!title || !message) {
      return res.status(400).json({ error: 'Announcement title and message are required.' });
    }

    const [result] = await pool.query(
      `INSERT INTO announcements (title, message, priority, is_active, created_by)
       VALUES (?, ?, ?, ?, ?)`,
      [
        title.trim(),
        message.trim(),
        priority || 'info',
        is_active === false || is_active === 0 ? 0 : 1,
        req.user.id,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM announcements WHERE id = ?', [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Admin create announcement error:', error);
    return res.status(500).json({ error: 'Failed to create announcement.' });
  }
});

router.put('/announcements/:id', async (req, res) => {
  try {
    const { title, message, priority, is_active } = req.body;
    if (!title || !message) {
      return res.status(400).json({ error: 'Announcement title and message are required.' });
    }

    const [result] = await pool.query(
      `UPDATE announcements SET title = ?, message = ?, priority = ?, is_active = ? WHERE id = ?`,
      [
        title.trim(),
        message.trim(),
        priority || 'info',
        is_active === false || is_active === 0 ? 0 : 1,
        req.params.id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Announcement not found.' });
    }

    const [rows] = await pool.query('SELECT * FROM announcements WHERE id = ?', [req.params.id]);
    return res.json(rows[0]);
  } catch (error) {
    console.error('Admin update announcement error:', error);
    return res.status(500).json({ error: 'Failed to update announcement.' });
  }
});

router.delete('/announcements/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM announcements WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Announcement not found.' });
    }
    return res.json({ message: 'Announcement deleted successfully.' });
  } catch (error) {
    console.error('Admin delete announcement error:', error);
    return res.status(500).json({ error: 'Failed to delete announcement.' });
  }
});

// ================= PACKAGES CRUD =================
router.get('/packages', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM packages ORDER BY created_at DESC');
    return res.json(rows);
  } catch (error) {
    console.error('Admin get packages error:', error);
    return res.status(500).json({ error: 'Failed to load packages.' });
  }
});

router.post('/packages', async (req, res) => {
  try {
    const {
      name,
      category,
      cameras_count,
      resolution,
      storage,
      price,
      warranty_months,
      description,
      image_url,
      is_active,
    } = req.body;

    if (!name || price === undefined) {
      return res.status(400).json({ error: 'Package name and price are required.' });
    }

    const [result] = await pool.query(
      `INSERT INTO packages (name, category, cameras_count, resolution, storage, price, warranty_months, description, image_url, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        category?.trim() || 'Home Security',
        Number(cameras_count || 4),
        resolution?.trim() || '4MP / 2K',
        storage?.trim() || '1TB Surveillance HDD',
        Number(price),
        Number(warranty_months || 24),
        description?.trim() || null,
        image_url?.trim() || null,
        is_active === false || is_active === 0 ? 0 : 1,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM packages WHERE id = ?', [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Admin create package error:', error);
    return res.status(500).json({ error: 'Failed to create CCTV package.' });
  }
});

router.put('/packages/:id', async (req, res) => {
  try {
    const {
      name,
      category,
      cameras_count,
      resolution,
      storage,
      price,
      warranty_months,
      description,
      image_url,
      is_active,
    } = req.body;

    const [result] = await pool.query(
      `UPDATE packages SET
        name = ?, category = ?, cameras_count = ?, resolution = ?, storage = ?,
        price = ?, warranty_months = ?, description = ?, image_url = ?, is_active = ?
      WHERE id = ?`,
      [
        name?.trim(),
        category?.trim() || 'Home Security',
        Number(cameras_count || 4),
        resolution?.trim() || '4MP / 2K',
        storage?.trim() || '1TB Surveillance HDD',
        Number(price || 0),
        Number(warranty_months || 24),
        description?.trim() || null,
        image_url?.trim() || null,
        is_active === false || is_active === 0 ? 0 : 1,
        req.params.id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Package not found.' });
    }

    const [rows] = await pool.query('SELECT * FROM packages WHERE id = ?', [req.params.id]);
    return res.json(rows[0]);
  } catch (error) {
    console.error('Admin update package error:', error);
    return res.status(500).json({ error: 'Failed to update CCTV package.' });
  }
});

router.delete('/packages/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM packages WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Package not found.' });
    }
    return res.json({ message: 'Package deleted successfully.' });
  } catch (error) {
    console.error('Admin delete package error:', error);
    return res.status(500).json({ error: 'Failed to delete CCTV package.' });
  }
});

// ================= INQUIRIES & CUSTOMERS =================
router.get('/inquiries', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM inquiries ORDER BY created_at DESC');
    return res.json(rows);
  } catch (error) {
    console.error('Admin get inquiries error:', error);
    return res.status(500).json({ error: 'Failed to load inquiries.' });
  }
});

router.put('/inquiries/:id', async (req, res) => {
  try {
    const { status, admin_reply } = req.body;
    const [result] = await pool.query(
      'UPDATE inquiries SET status = ?, admin_reply = ? WHERE id = ?',
      [status || 'Contacted', admin_reply?.trim() || null, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }
    const [rows] = await pool.query('SELECT * FROM inquiries WHERE id = ?', [req.params.id]);
    return res.json(rows[0]);
  } catch (error) {
    console.error('Admin update inquiry error:', error);
    return res.status(500).json({ error: 'Failed to update inquiry.' });
  }
});

router.delete('/inquiries/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM inquiries WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }
    return res.json({ message: 'Inquiry deleted successfully.' });
  } catch (error) {
    console.error('Admin delete inquiry error:', error);
    return res.status(500).json({ error: 'Failed to delete inquiry.' });
  }
});

router.get('/customers', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, u.phone, u.address, u.created_at,
        (SELECT COUNT(*) FROM installations i WHERE i.customer_id = u.id OR i.customer_email = u.email) AS installation_count
       FROM users u
       WHERE u.role = 'customer'
       ORDER BY u.created_at DESC`
    );
    return res.json(rows);
  } catch (error) {
    console.error('Admin get customers error:', error);
    return res.status(500).json({ error: 'Failed to load customers.' });
  }
});

router.delete('/customers/:id', async (req, res) => {
  try {
    const [result] = await pool.query(
      "DELETE FROM users WHERE id = ? AND role = 'customer'",
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Customer account not found.' });
    }
    return res.json({ message: 'Customer account deleted successfully.' });
  } catch (error) {
    console.error('Admin delete customer error:', error);
    return res.status(500).json({ error: 'Failed to delete customer account.' });
  }
});

// ================= ADMIN PHOTO UPLOAD =================
router.post('/upload', async (req, res) => {
  try {
    const { filename, dataUrl } = req.body || {};
    if (!dataUrl || typeof dataUrl !== 'string') {
      return res.status(400).json({ error: 'Image data is required.' });
    }

    const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/i);
    if (!match) {
      return res.status(400).json({ error: 'Only PNG, JPG, WEBP, or GIF images are supported.' });
    }

    const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image size must be 5MB or smaller.' });
    }

    const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const safeBase = String(filename || 'product')
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40);
    const outName = `${Date.now()}_${safeBase || 'product'}.${ext}`;
    fs.writeFileSync(path.join(uploadsDir, outName), buffer);

    return res.status(201).json({ url: `/uploads/${outName}` });
  } catch (error) {
    console.error('Admin upload error:', error);
    return res.status(500).json({ error: 'Failed to upload image.' });
  }
});

// ================= PRODUCTS CRUD =================
router.get('/products', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
    return res.json(rows);
  } catch (error) {
    console.error('Admin get products error:', error);
    return res.status(500).json({ error: 'Failed to load products.' });
  }
});

router.post('/products', async (req, res) => {
  try {
    const {
      name,
      category,
      brand,
      model_number,
      price,
      warranty_months,
      specs,
      description,
      image_url,
      is_active,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Product name is required.' });
    }

    const [result] = await pool.query(
      `INSERT INTO products
       (name, category, brand, model_number, price, warranty_months, specs, description, image_url, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        category?.trim() || 'CCTV Camera',
        brand?.trim() || 'Hikvision',
        model_number?.trim() || null,
        Number(price || 0),
        Number(warranty_months || 24),
        specs?.trim() || null,
        description?.trim() || null,
        image_url?.trim() || null,
        is_active === false ? 0 : 1,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Admin create product error:', error);
    return res.status(500).json({ error: 'Failed to create product.' });
  }
});

router.put('/products/:id', async (req, res) => {
  try {
    const {
      name,
      category,
      brand,
      model_number,
      price,
      warranty_months,
      specs,
      description,
      image_url,
      is_active,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Product name is required.' });
    }

    const [result] = await pool.query(
      `UPDATE products
       SET name = ?, category = ?, brand = ?, model_number = ?, price = ?, warranty_months = ?, specs = ?, description = ?, image_url = ?, is_active = ?
       WHERE id = ?`,
      [
        name.trim(),
        category?.trim() || 'CCTV Camera',
        brand?.trim() || 'Hikvision',
        model_number?.trim() || null,
        Number(price || 0),
        Number(warranty_months || 24),
        specs?.trim() || null,
        description?.trim() || null,
        image_url?.trim() || null,
        is_active ? 1 : 0,
        req.params.id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    return res.json(rows[0]);
  } catch (error) {
    console.error('Admin update product error:', error);
    return res.status(500).json({ error: 'Failed to update product.' });
  }
});

router.delete('/products/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    return res.json({ message: 'Product deleted successfully.' });
  } catch (error) {
    console.error('Admin delete product error:', error);
    return res.status(500).json({ error: 'Failed to delete product.' });
  }
});

// ================= SLIDESHOW CRUD =================
router.get('/slides', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM slides ORDER BY sort_order ASC, created_at DESC'
    );
    return res.json(rows);
  } catch (error) {
    console.error('Admin get slides error:', error);
    return res.status(500).json({ error: 'Failed to load slides.' });
  }
});

router.post('/slides', async (req, res) => {
  try {
    const { title, subtitle, badge, image_url, sort_order, is_active } = req.body;
    if (!title || !title.trim() || !image_url || !image_url.trim()) {
      return res.status(400).json({ error: 'Slide title and photo are required.' });
    }

    const [result] = await pool.query(
      `INSERT INTO slides (title, subtitle, badge, image_url, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        subtitle?.trim() || null,
        badge?.trim() || 'Featured',
        image_url.trim(),
        Number(sort_order || 0),
        is_active === false || is_active === 0 ? 0 : 1,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM slides WHERE id = ?', [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Admin create slide error:', error);
    return res.status(500).json({ error: 'Failed to create slide.' });
  }
});

router.put('/slides/:id', async (req, res) => {
  try {
    const { title, subtitle, badge, image_url, sort_order, is_active } = req.body;
    if (!title || !title.trim() || !image_url || !image_url.trim()) {
      return res.status(400).json({ error: 'Slide title and photo are required.' });
    }

    const [result] = await pool.query(
      `UPDATE slides
       SET title = ?, subtitle = ?, badge = ?, image_url = ?, sort_order = ?, is_active = ?
       WHERE id = ?`,
      [
        title.trim(),
        subtitle?.trim() || null,
        badge?.trim() || 'Featured',
        image_url.trim(),
        Number(sort_order || 0),
        is_active ? 1 : 0,
        req.params.id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Slide not found.' });
    }

    const [rows] = await pool.query('SELECT * FROM slides WHERE id = ?', [req.params.id]);
    return res.json(rows[0]);
  } catch (error) {
    console.error('Admin update slide error:', error);
    return res.status(500).json({ error: 'Failed to update slide.' });
  }
});

router.delete('/slides/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM slides WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Slide not found.' });
    }
    return res.json({ message: 'Slide deleted successfully.' });
  } catch (error) {
    console.error('Admin delete slide error:', error);
    return res.status(500).json({ error: 'Failed to delete slide.' });
  }
});

module.exports = router;
