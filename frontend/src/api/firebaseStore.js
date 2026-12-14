const PROJECT_ID = 'smartapp-95cf1';
const API_KEY = 'AIzaSyAKGb8GpoXSFLXGBY-tH5ryDwEznAID8ms';
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;
const BASE = import.meta.env.BASE_URL || '/';

const SEED_DATA = {
  packages: [
    {
      name: 'Smart Wi-Fi PTZ Dual Pack',
      category: 'Smart Wi-Fi',
      cameras_count: 2,
      resolution: '3MP Pan/Tilt + Two-Way Audio',
      storage: '256GB MicroSD (2x 128GB)',
      price: 39500,
      warranty_months: 12,
      description:
        'Quick wireless installation with 360-degree tracking, siren alarm, and cloud/SD recording.',
      image_url: null,
      is_active: 1,
      created_at: '2026-12-01T08:00:00.000Z',
    },
    {
      name: 'Starter Home 4-Cam HD Kit',
      category: 'Home Security',
      cameras_count: 4,
      resolution: '2MP Full HD ColorVU',
      storage: '1TB Surveillance HDD',
      price: 68500,
      warranty_months: 24,
      description:
        '4 Full-Color Night Vision cameras, 4CH DVR, 1TB HDD, mobile app setup, and clean cabling across Chavakachcheri.',
      image_url: `${BASE}uploads/1796136704386_IMG-20241020-WA0018.jpg`,
      is_active: 1,
      created_at: '2026-12-01T08:00:00.000Z',
    },
    {
      name: 'Pro Business 8-Cam IP PoE',
      category: 'Commercial',
      cameras_count: 8,
      resolution: '4MP 2K IP PoE',
      storage: '2TB Surveillance HDD',
      price: 148000,
      warranty_months: 36,
      description:
        '8 weatherproof IP67 PoE dome & bullet cameras, 8CH NVR, 2TB HDD, motion alerts, and remote desktop/mobile viewing.',
      image_url: null,
      is_active: 1,
      created_at: '2026-12-01T08:00:00.000Z',
    },
    {
      name: 'Enterprise 16-Cam Warehouse',
      category: 'Industrial',
      cameras_count: 16,
      resolution: '5MP Ultra HD AI',
      storage: '4TB Surveillance HDD',
      price: 285000,
      warranty_months: 36,
      description:
        '16 AI human/vehicle detection cameras, 16CH NVR, 4TB HDD, UPS backup ready, and priority on-site support.',
      image_url: null,
      is_active: 1,
      created_at: '2026-12-01T08:00:00.000Z',
    },
  ],
  products: [
    {
      name: '4MP ColorVu Bullet IP Camera',
      category: 'IP Camera',
      brand: 'Hikvision',
      model_number: 'DS-2CD1047G2-LU',
      price: 19500,
      warranty_months: 24,
      specs: '4MP 2K Resolution | 24/7 Full-Color Night Vision | Built-in Mic | IP67 Weatherproof | PoE',
      description:
        'High-clarity outdoor bullet camera with warm supplemental lighting for vivid color video even in low light.',
      image_url: `${BASE}uploads/1796124401092_IMG-20241020-WA0018.jpg`,
      is_active: 1,
      created_at: '2026-12-01T08:00:00.000Z',
    },
    {
      name: '2MP Indoor Dome HD Camera',
      category: 'HD Camera',
      brand: 'Hikvision',
      model_number: 'DS-2CE76D0T-EXIPF',
      price: 7800,
      warranty_months: 24,
      specs: '1080p Full HD | 20m Smart IR Night Vision | 2.8mm Wide Lens | Compact Indoor Dome',
      description: 'Reliable indoor dome camera ideal for homes, offices, and retail counters.',
      image_url: `${BASE}uploads/1796630102739_IMG-20241020-WA0016.jpg`,
      is_active: 1,
      created_at: '2026-12-01T08:00:00.000Z',
    },
    {
      name: '8-Channel PoE NVR Recorder',
      category: 'NVR / DVR',
      brand: 'Hikvision',
      model_number: 'DS-7608NI-Q1/8P',
      price: 38500,
      warranty_months: 36,
      specs: '8 PoE Ports | Up to 8MP Recording | H.265+ Compression | HDMI/VGA Output | Mobile App Ready',
      description:
        'Plug-and-play 8-channel Network Video Recorder with built-in PoE switch and remote mobile playback.',
      image_url: `${BASE}uploads/1796630111747_IMG-20250326-WA0043.jpg`,
      is_active: 1,
      created_at: '2026-12-01T08:00:00.000Z',
    },
    {
      name: '4G Solar PTZ Smart Camera',
      category: 'Solar / Wi-Fi',
      brand: 'EZVIZ / Dahua',
      model_number: 'SC-4G-PTZ360',
      price: 29500,
      warranty_months: 12,
      specs: '3MP QHD | Solar Panel + Battery | 355° Pan / 90° Tilt | 4G SIM Support | Two-Way Audio',
      description:
        'Wire-free solar-powered 4G camera for farms, construction sites, and remote gates without Wi-Fi.',
      image_url: `${BASE}uploads/1796630128513_IMG-20250510-WA0009.jpg`,
      is_active: 1,
      created_at: '2026-12-01T08:00:00.000Z',
    },
  ],
  announcements: [
    {
      title: 'Free Site Survey in Chavakachcheri & Jaffna Peninsula',
      message:
        'Book any 4-camera or 8-camera CCTV package this month and receive a complimentary on-site security assessment and mobile app setup. Call 078 8939 927.',
      priority: 'promo',
      is_active: 1,
      created_at: '2026-12-01T08:00:00.000Z',
    },
    {
      title: 'Monsoon Surge Protection Advisory',
      message:
        'We recommend adding surge protectors for outdoor PoE switches during heavy rains. Contact us on 078 8939 927 for rapid support.',
      priority: 'urgent',
      is_active: 1,
      created_at: '2026-12-01T08:00:00.000Z',
    },
  ],
  installations: [
    {
      customer_name: 'K. Senthuran',
      customer_phone: '077 456 7890',
      customer_email: 'customer@smartview.lk',
      site_address: 'Station Road, Chavakachcheri',
      package_name: 'Starter Home 4-Cam HD Kit',
      camera_count: 4,
      system_type: 'ColorVU HD DVR',
      status: 'Completed',
      scheduled_date: '2026-12-01',
      total_amount: 68500,
      notes: 'Installed 2 outdoor bullet + 2 indoor dome cameras.',
      created_at: '2026-12-01T08:00:00.000Z',
    },
  ],
};

function toFsValue(val) {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  return { stringValue: String(val) };
}

function toFsFields(obj) {
  const fields = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'id') continue;
    fields[k] = toFsValue(v);
  }
  return fields;
}

function fromFsValue(v) {
  if (!v) return null;
  if ('nullValue' in v) return null;
  if ('booleanValue' in v) return v.booleanValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('stringValue' in v) return v.stringValue;
  return null;
}

function fromFsDoc(docObj) {
  const id = docObj.name.split('/').pop();
  const out = { id };
  for (const [k, v] of Object.entries(docObj.fields || {})) {
    out[k] = fromFsValue(v);
  }
  return out;
}

async function fsRequest(subPath, method = 'GET', body = null) {
  const sep = subPath.includes('?') ? '&' : '?';
  const res = await fetch(`${FIRESTORE_BASE}${subPath}${sep}key=${API_KEY}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error?.message || `Firestore error (${res.status})`);
  }
  return data;
}

let seedPromise = null;

async function ensureSeeded() {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    try {
      await fsRequest('/smartview_meta/seeded', 'GET');
      return;
    } catch {
      // Not seeded yet
    }
    for (const [colName, items] of Object.entries(SEED_DATA)) {
      const existing = await fsRequest(`/smartview_${colName}?pageSize=1`, 'GET').catch(() => ({}));
      if (!existing.documents || existing.documents.length === 0) {
        for (const item of items) {
          await fsRequest(`/smartview_${colName}`, 'POST', { fields: toFsFields(item) });
        }
      }
    }
    await fsRequest('/smartview_meta?documentId=seeded', 'POST', {
      fields: toFsFields({ seeded: 1, seeded_at: new Date().toISOString() }),
    }).catch(() => {});
  })();
  return seedPromise;
}

async function listCol(colName) {
  await ensureSeeded();
  const data = await fsRequest(`/smartview_${colName}?pageSize=100`, 'GET');
  return (data.documents || [])
    .map(fromFsDoc)
    .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
}

function compressDataUrl(dataUrl, maxDim = 900, quality = 0.78) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export async function handleFirebaseApi(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  const cleanPath = path.split('?')[0];

  if (cleanPath === '/auth/login' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (email === 'smartviewcctvsolution07@gmail.com' && password === 'Admin@123') {
      return {
        token: 'firebase-admin-token',
        user: {
          id: 1,
          name: 'SmartView Admin',
          email: 'smartviewcctvsolution07@gmail.com',
          role: 'admin',
        },
      };
    }
    throw new Error('Invalid admin email or password.');
  }

  if (cleanPath === '/public/packages' && method === 'GET') {
    const rows = await listCol('packages');
    return rows.filter((p) => p.is_active).sort((a, b) => Number(a.price) - Number(b.price));
  }
  if (cleanPath === '/public/products' && method === 'GET') {
    const rows = await listCol('products');
    return rows.filter((p) => p.is_active);
  }
  if (cleanPath === '/public/slides' && method === 'GET') {
    const rows = await listCol('slides');
    return rows
      .filter((s) => s.is_active)
      .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0));
  }
  if (cleanPath === '/public/announcements' && method === 'GET') {
    const rows = await listCol('announcements');
    return rows.filter((a) => a.is_active);
  }
  if (cleanPath === '/public/quote-request' && method === 'POST') {
    const payload = {
      ...body,
      status: 'Pending',
      total_amount: Number(body.total_amount || 0),
      created_at: new Date().toISOString(),
    };
    const created = await fsRequest('/smartview_installations', 'POST', {
      fields: toFsFields(payload),
    });
    return {
      id: created.name.split('/').pop(),
      message: 'Installation quote request submitted successfully.',
    };
  }
  if (cleanPath === '/public/inquiries' && method === 'POST') {
    const payload = {
      ...body,
      status: 'New',
      admin_reply: null,
      created_at: new Date().toISOString(),
    };
    const created = await fsRequest('/smartview_inquiries', 'POST', {
      fields: toFsFields(payload),
    });
    return {
      id: created.name.split('/').pop(),
      message: 'Your inquiry has been sent to SmartView Cctv Solution.',
    };
  }

  if (cleanPath === '/admin/stats' && method === 'GET') {
    const [installations, packages, announcements, inquiries, customers, products] =
      await Promise.all([
        listCol('installations'),
        listCol('packages'),
        listCol('announcements'),
        listCol('inquiries'),
        listCol('customers'),
        listCol('products'),
      ]);
    return {
      totalInstallations: installations.length,
      pendingInstallations: installations.filter((i) => i.status === 'Pending').length,
      completedInstallations: installations.filter((i) => i.status === 'Completed').length,
      totalValue: installations.reduce((s, i) => s + Number(i.total_amount || 0), 0),
      totalPackages: packages.length,
      activePackages: packages.filter((p) => p.is_active).length,
      totalAnnouncements: announcements.length,
      activeAnnouncements: announcements.filter((a) => a.is_active).length,
      totalInquiries: inquiries.length,
      newInquiries: inquiries.filter((i) => i.status === 'New').length,
      totalCustomers: customers.length,
      totalProducts: products.length,
      activeProducts: products.filter((p) => p.is_active).length,
    };
  }

  if (cleanPath === '/admin/upload' && method === 'POST') {
    const compressed = await compressDataUrl(body.dataUrl);
    return { url: compressed };
  }

  const match = cleanPath.match(
    /^\/admin\/(installations|announcements|packages|products|slides|inquiries|customers)(?:\/([^/]+))?$/
  );
  if (match) {
    const [, col, id] = match;

    if (method === 'GET' && !id) {
      const rows = await listCol(col);
      if (col === 'slides') {
        return rows.sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0));
      }
      return rows;
    }

    if (method === 'POST' && !id) {
      const payload = {
        ...body,
        is_active: body.is_active === false || body.is_active === 0 ? 0 : 1,
        created_at: new Date().toISOString(),
      };
      const created = await fsRequest(`/smartview_${col}`, 'POST', {
        fields: toFsFields(payload),
      });
      return fromFsDoc(created);
    }

    if (method === 'PUT' && id) {
      const { id: _ignored, ...rest } = body;
      const payload = {
        ...rest,
        ...(rest.is_active !== undefined
          ? { is_active: rest.is_active === false || rest.is_active === 0 ? 0 : 1 }
          : {}),
        updated_at: new Date().toISOString(),
      };
      const fieldMask = Object.keys(payload)
        .map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`)
        .join('&');
      const updated = await fsRequest(`/smartview_${col}/${id}?${fieldMask}`, 'PATCH', {
        fields: toFsFields(payload),
      });
      return fromFsDoc(updated);
    }

    if (method === 'DELETE' && id) {
      await fsRequest(`/smartview_${col}/${id}`, 'DELETE');
      return { message: 'Deleted successfully.' };
    }
  }

  throw new Error(`Unsupported route: ${method} ${cleanPath}`);
}
