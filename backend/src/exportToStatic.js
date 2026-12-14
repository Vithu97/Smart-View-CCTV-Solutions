require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const fs = require('fs');
const path = require('path');
const { pool } = require('./db/pool');

function mapImageUrl(url) {
  if (!url) return null;
  if (url.startsWith('/uploads/')) {
    return `__BASE__${url.slice(1)}`;
  }
  return url;
}

async function main() {
  const rootDir = path.join(__dirname, '..', '..');
  const backendUploads = path.join(rootDir, 'backend', 'uploads');
  const publicUploads = path.join(rootDir, 'frontend', 'public', 'uploads');

  if (fs.existsSync(backendUploads)) {
    fs.mkdirSync(publicUploads, { recursive: true });
    for (const file of fs.readdirSync(backendUploads)) {
      fs.copyFileSync(path.join(backendUploads, file), path.join(publicUploads, file));
    }
  }

  const [packages] = await pool.query('SELECT * FROM packages ORDER BY price ASC');
  const [products] = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
  const [slides] = await pool.query('SELECT * FROM slides ORDER BY sort_order ASC, created_at DESC');
  const [announcements] = await pool.query(
    "SELECT * FROM announcements ORDER BY FIELD(priority, 'urgent', 'promo', 'info'), created_at DESC"
  );
  const [installations] = await pool.query('SELECT * FROM installations ORDER BY created_at DESC');

  const data = {
    packages: packages.map((p) => ({
      ...p,
      price: Number(p.price),
      image_url: mapImageUrl(p.image_url),
    })),
    products: products.map((p) => ({
      ...p,
      price: Number(p.price),
      image_url: mapImageUrl(p.image_url),
    })),
    announcements,
    slides: slides.map((s) => ({
      ...s,
      image_url: mapImageUrl(s.image_url),
    })),
    installations: installations.map((i) => ({
      ...i,
      total_amount: Number(i.total_amount || 0),
    })),
    inquiries: [],
    customers: [],
  };

  const json = JSON.stringify(data, null, 2).replace(
    /"__BASE__([^"]+)"/g,
    '`${BASE}$1`'
  );

  const staticStorePath = path.join(rootDir, 'frontend', 'src', 'api', 'staticStore.js');
  const content = fs.readFileSync(staticStorePath, 'utf8');
  const versionKey = `smartview_cctv_static_store_${Date.now()}`;

  const updated = content
    .replace(/const STORE_KEY = '[^']+';/, `const STORE_KEY = '${versionKey}';`)
    .replace(/const INITIAL_DATA = \{[\s\S]*?\n\};/, `const INITIAL_DATA = ${json};`);

  fs.writeFileSync(staticStorePath, updated, 'utf8');
  console.log('Exported MySQL data and photos to frontend/src/api/staticStore.js');
  process.exit(0);
}

main().catch((err) => {
  console.error('Export failed:', err.message);
  process.exit(1);
});
