const STORE_KEY = 'smartview_cctv_static_store_1797270772682';
const BASE = import.meta.env.BASE_URL || '/';

const INITIAL_DATA = {
  "packages": [
    {
      "id": 4,
      "name": "Smart Wi-Fi PTZ Dual Pack",
      "category": "Smart Wi-Fi",
      "cameras_count": 2,
      "resolution": "3MP Pan/Tilt + Two-Way Audio",
      "storage": "256GB MicroSD (2x 128GB)",
      "price": 39500,
      "warranty_months": 12,
      "description": "Quick wireless installation with 360-degree tracking, siren alarm, and cloud/SD recording.",
      "image_url": `${BASE}uploads/1796642568703_IMG-20250515-WA0023.jpg`,
      "is_active": 1,
      "created_at": "2026-12-01T09:39:07.000Z",
      "updated_at": "2026-12-07T11:22:50.000Z"
    },
    {
      "id": 1,
      "name": "Starter Home 4-Cam HD Kit",
      "category": "Home Security",
      "cameras_count": 4,
      "resolution": "2MP Full HD ColorVU",
      "storage": "1TB Surveillance HDD",
      "price": 68500,
      "warranty_months": 24,
      "description": "4 Full-Color Night Vision cameras, 4CH DVR, 1TB HDD, mobile app setup, and clean cabling across Chavakachcheri.",
      "image_url": `${BASE}uploads/1796136704386_IMG-20241020-WA0018.jpg`,
      "is_active": 1,
      "created_at": "2026-12-01T09:39:07.000Z",
      "updated_at": "2026-12-01T14:51:47.000Z"
    },
    {
      "id": 2,
      "name": "Pro Business 8-Cam IP PoE",
      "category": "Commercial",
      "cameras_count": 8,
      "resolution": "4MP 2K IP PoE",
      "storage": "2TB Surveillance HDD",
      "price": 148000,
      "warranty_months": 36,
      "description": "8 weatherproof IP67 PoE dome & bullet cameras, 8CH NVR, 2TB HDD, motion alerts, and remote desktop/mobile viewing.",
      "image_url": `${BASE}uploads/1796642544813_IMG-20241020-WA0016.jpg`,
      "is_active": 1,
      "created_at": "2026-12-01T09:39:07.000Z",
      "updated_at": "2026-12-07T11:22:26.000Z"
    },
    {
      "id": 3,
      "name": "Enterprise 16-Cam Warehouse",
      "category": "Industrial",
      "cameras_count": 16,
      "resolution": "5MP Ultra HD AI",
      "storage": "4TB Surveillance HDD",
      "price": 285000,
      "warranty_months": 36,
      "description": "16 AI human/vehicle detection cameras, 16CH NVR, 4TB HDD, UPS backup ready, and priority on-site support.",
      "image_url": `${BASE}uploads/1796642555091_IMG-20250510-WA0019.jpg`,
      "is_active": 1,
      "created_at": "2026-12-01T09:39:07.000Z",
      "updated_at": "2026-12-07T11:22:37.000Z"
    }
  ],
  "products": [
    {
      "id": 1,
      "name": "4MP ColorVu Bullet IP Camera",
      "category": "IP Camera",
      "brand": "Hikvision",
      "model_number": "DS-2CD1047G2-LU",
      "price": 19500,
      "warranty_months": 24,
      "specs": "4MP 2K Resolution | 24/7 Full-Color Night Vision | Built-in Mic | IP67 Weatherproof | PoE",
      "description": "High-clarity outdoor bullet camera with warm supplemental lighting for vivid color video even in low light.",
      "image_url": `${BASE}uploads/1796124401092_IMG-20241020-WA0018.jpg`,
      "is_active": 1,
      "created_at": "2026-12-01T10:28:41.000Z",
      "updated_at": "2026-12-01T11:26:44.000Z"
    },
    {
      "id": 2,
      "name": "2MP Indoor Dome HD Camera",
      "category": "HD Camera",
      "brand": "Hikvision",
      "model_number": "DS-2CE76D0T-EXIPF",
      "price": 7800,
      "warranty_months": 24,
      "specs": "1080p Full HD | 20m Smart IR Night Vision | 2.8mm Wide Lens | Compact Indoor Dome",
      "description": "Reliable indoor dome camera ideal for homes, offices, and retail counters.",
      "image_url": `${BASE}uploads/1796630102739_IMG-20241020-WA0016.jpg`,
      "is_active": 1,
      "created_at": "2026-12-01T10:28:41.000Z",
      "updated_at": "2026-12-07T07:55:04.000Z"
    },
    {
      "id": 3,
      "name": "8-Channel PoE NVR Recorder",
      "category": "NVR / DVR",
      "brand": "Hikvision",
      "model_number": "DS-7608NI-Q1/8P",
      "price": 38500,
      "warranty_months": 36,
      "specs": "8 PoE Ports | Up to 8MP Recording | H.265+ Compression | HDMI/VGA Output | Mobile App Ready",
      "description": "Plug-and-play 8-channel Network Video Recorder with built-in PoE switch and remote mobile playback.",
      "image_url": `${BASE}uploads/1796630111747_IMG-20250326-WA0043.jpg`,
      "is_active": 1,
      "created_at": "2026-12-01T10:28:41.000Z",
      "updated_at": "2026-12-07T07:55:13.000Z"
    },
    {
      "id": 4,
      "name": "4G Solar PTZ Smart Camera",
      "category": "Solar / Wi-Fi",
      "brand": "EZVIZ / Dahua",
      "model_number": "SC-4G-PTZ360",
      "price": 29500,
      "warranty_months": 12,
      "specs": "3MP QHD | Solar Panel + Battery | 355° Pan / 90° Tilt | 4G SIM Support | Two-Way Audio",
      "description": "Wire-free solar-powered 4G camera for farms, construction sites, and remote gates without Wi-Fi.",
      "image_url": `${BASE}uploads/1796630128513_IMG-20250510-WA0009.jpg`,
      "is_active": 1,
      "created_at": "2026-12-01T10:28:41.000Z",
      "updated_at": "2026-12-07T07:55:31.000Z"
    }
  ],
  "announcements": [
    {
      "id": 3,
      "title": "Monsoon Surge Protection Advisory",
      "message": "We recommend adding surge protectors for outdoor PoE switches during heavy rains. Contact Mr. V.Jathursan (GM) for rapid support.",
      "priority": "urgent",
      "is_active": 1,
      "created_by": 1,
      "created_at": "2026-12-01T09:39:07.000Z",
      "updated_at": "2026-12-01T09:39:07.000Z"
    },
    {
      "id": 2,
      "title": "24/7 Annual Maintenance & NVR Health Check",
      "message": "Existing SmartView Cctv Solution customers can schedule HDD health checks, lens cleaning, and firmware updates directly from the Customer Dashboard.",
      "priority": "info",
      "is_active": 1,
      "created_by": 1,
      "created_at": "2026-12-01T09:39:07.000Z",
      "updated_at": "2026-12-01T09:39:07.000Z"
    }
  ],
  "slides": [],
  "installations": [
    {
      "id": 2,
      "customer_id": 2,
      "customer_name": "K. Senthuran",
      "customer_phone": "077 456 7890",
      "customer_email": "customer@smartview.lk",
      "site_address": "Main Street Shop, Chavakachcheri",
      "package_id": 1,
      "package_name": "Pro Business 8-Cam IP PoE",
      "camera_count": 8,
      "system_type": "IP PoE / NVR",
      "status": "In Progress",
      "scheduled_date": "2026-12-02T18:30:00.000Z",
      "total_amount": 148000,
      "notes": "Cabling complete; NVR rack mounting scheduled.",
      "created_at": "2026-12-01T09:39:07.000Z",
      "updated_at": "2026-12-01T09:39:07.000Z"
    },
    {
      "id": 3,
      "customer_id": null,
      "customer_name": "M. Thirukumaran",
      "customer_phone": "076 221 9088",
      "customer_email": "thiru.traders@example.com",
      "site_address": "Kandy Road, Meesalai",
      "package_id": 1,
      "package_name": "Enterprise 16-Cam Warehouse",
      "camera_count": 16,
      "system_type": "AI IP NVR",
      "status": "Site Survey",
      "scheduled_date": "2026-12-04T18:30:00.000Z",
      "total_amount": 285000,
      "notes": "Warehouse perimeter & loading bay survey scheduled.",
      "created_at": "2026-12-01T09:39:07.000Z",
      "updated_at": "2026-12-01T09:39:07.000Z"
    }
  ],
  "inquiries": [],
  "customers": []
};

function readStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) {
      localStorage.setItem(STORE_KEY, JSON.stringify(INITIAL_DATA));
      return structuredClone(INITIAL_DATA);
    }
    return JSON.parse(raw);
  } catch {
    return structuredClone(INITIAL_DATA);
  }
}

function writeStore(store) {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

function nextId(list) {
  return list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
}

export async function handleStaticApi(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  const cleanPath = path.split('?')[0];
  const store = readStore();

  // Auth
  if (cleanPath === '/auth/login' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (email === 'smartviewcctvsolution07@gmail.com' && password === 'Admin@123') {
      return {
        token: 'static-admin-token',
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

  // Public routes
  if (cleanPath === '/public/packages' && method === 'GET') {
    return store.packages.filter((p) => p.is_active).sort((a, b) => a.price - b.price);
  }
  if (cleanPath === '/public/products' && method === 'GET') {
    return store.products.filter((p) => p.is_active);
  }
  if (cleanPath === '/public/slides' && method === 'GET') {
    return store.slides
      .filter((s) => s.is_active)
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  }
  if (cleanPath === '/public/announcements' && method === 'GET') {
    return store.announcements.filter((a) => a.is_active);
  }
  if (cleanPath === '/public/quote-request' && method === 'POST') {
    const item = {
      id: nextId(store.installations),
      ...body,
      status: 'Pending',
      total_amount: Number(body.total_amount || 0),
      created_at: new Date().toISOString(),
    };
    store.installations.unshift(item);
    writeStore(store);
    return { id: item.id, message: 'Installation quote request submitted successfully.' };
  }
  if (cleanPath === '/public/inquiries' && method === 'POST') {
    const item = {
      id: nextId(store.inquiries),
      ...body,
      status: 'New',
      admin_reply: null,
      created_at: new Date().toISOString(),
    };
    store.inquiries.unshift(item);
    writeStore(store);
    return { id: item.id, message: 'Your inquiry has been sent to SmartView Cctv Solution.' };
  }

  // Admin stats & upload
  if (cleanPath === '/admin/stats' && method === 'GET') {
    return {
      totalInstallations: store.installations.length,
      pendingInstallations: store.installations.filter((i) => i.status === 'Pending').length,
      completedInstallations: store.installations.filter((i) => i.status === 'Completed').length,
      totalValue: store.installations.reduce((s, i) => s + Number(i.total_amount || 0), 0),
      totalPackages: store.packages.length,
      activePackages: store.packages.filter((p) => p.is_active).length,
      totalAnnouncements: store.announcements.length,
      activeAnnouncements: store.announcements.filter((a) => a.is_active).length,
      totalInquiries: store.inquiries.length,
      newInquiries: store.inquiries.filter((i) => i.status === 'New').length,
      totalCustomers: store.customers.length,
      totalProducts: store.products.length,
      activeProducts: store.products.filter((p) => p.is_active).length,
    };
  }
  if (cleanPath === '/admin/upload' && method === 'POST') {
    return { url: body.dataUrl };
  }

  // Generic CRUD collections for /admin/<collection>
  const match = cleanPath.match(
    /^\/admin\/(installations|announcements|packages|products|slides|inquiries|customers)(?:\/(\d+))?$/
  );
  if (match) {
    const [, col, idStr] = match;
    const list = store[col];
    if (method === 'GET' && !idStr) return list;
    if (method === 'POST' && !idStr) {
      const created = {
        id: nextId(list),
        ...body,
        is_active: body.is_active === false || body.is_active === 0 ? 0 : 1,
        created_at: new Date().toISOString(),
      };
      list.unshift(created);
      writeStore(store);
      return created;
    }
    if (method === 'PUT' && idStr) {
      const idx = list.findIndex((item) => String(item.id) === idStr);
      if (idx === -1) throw new Error('Record not found.');
      list[idx] = {
        ...list[idx],
        ...body,
        is_active:
          body.is_active !== undefined
            ? body.is_active === false || body.is_active === 0
              ? 0
              : 1
            : list[idx].is_active,
      };
      writeStore(store);
      return list[idx];
    }
    if (method === 'DELETE' && idStr) {
      store[col] = list.filter((item) => String(item.id) !== idStr);
      writeStore(store);
      return { message: 'Deleted successfully.' };
    }
  }

  throw new Error(`Unsupported static route: ${method} ${cleanPath}`);
}
