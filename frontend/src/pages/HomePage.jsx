import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  HardDrive,
  Megaphone,
  Package,
  PhoneCall,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { apiRequest, COMPANY_DETAILS, resolveImageUrl } from '../api/client';

const DEFAULT_SLIDES = [
  {
    badge: '24/7 Full-Color Night Vision',
    title: 'HD & 4MP IP ColorVu Surveillance',
    subtitle: 'Crystal-clear day & night footage with weatherproof IP67 outdoor cameras.',
    image: `${import.meta.env.BASE_URL}logo.jpg`,
    isLogo: true,
  },
  {
    badge: 'Smart Mobile Monitoring',
    title: 'Watch Live Anywhere on Your Phone',
    subtitle: 'Instant motion alerts, cloud/HDD playback, and multi-device remote viewing.',
    image: null,
  },
  {
    badge: 'Free Site Survey',
    title: 'Complete Home & Business Packages',
    subtitle: 'Clean concealed cabling, NVR/DVR setup, and up to 36 months warranty.',
    image: null,
  },
];

const FALLBACK_PRODUCTS = [
  {
    id: 1,
    name: '4MP ColorVu Bullet IP Camera',
    category: 'IP Camera',
    brand: 'Hikvision',
    model_number: 'DS-2CD1047G2-LU',
    price: 19500,
    warranty_months: 24,
    specs: '4MP 2K Resolution | 24/7 Full-Color Night Vision | Built-in Mic | IP67 Weatherproof | PoE',
    description: 'High-clarity outdoor bullet camera with warm supplemental lighting for vivid color video even in low light.',
    image_url: null,
  },
  {
    id: 2,
    name: '2MP Indoor Dome HD Camera',
    category: 'HD Camera',
    brand: 'Hikvision',
    model_number: 'DS-2CE76D0T-EXIPF',
    price: 7800,
    warranty_months: 24,
    specs: '1080p Full HD | 20m Smart IR Night Vision | 2.8mm Wide Lens | Compact Indoor Dome',
    description: 'Reliable indoor dome camera ideal for homes, offices, and retail counters.',
    image_url: null,
  },
  {
    id: 3,
    name: '8-Channel PoE NVR Recorder',
    category: 'NVR / DVR',
    brand: 'Hikvision',
    model_number: 'DS-7608NI-Q1/8P',
    price: 38500,
    warranty_months: 36,
    specs: '8 PoE Ports | Up to 8MP Recording | H.265+ Compression | HDMI/VGA Output | Mobile App Ready',
    description: 'Plug-and-play 8-channel Network Video Recorder with built-in PoE switch and remote mobile playback.',
    image_url: null,
  },
  {
    id: 4,
    name: '4G Solar PTZ Smart Camera',
    category: 'Solar / Wi-Fi',
    brand: 'EZVIZ / Dahua',
    model_number: 'SC-4G-PTZ360',
    price: 29500,
    warranty_months: 12,
    specs: '3MP QHD | Solar Panel + Battery | 355° Pan / 90° Tilt | 4G SIM Support | Two-Way Audio',
    description: 'Wire-free solar-powered 4G camera for farms, construction sites, and remote gates without Wi-Fi.',
    image_url: null,
  },
];

const FALLBACK_PACKAGES = [
  {
    id: 1,
    name: 'Smart Wi-Fi PTZ Dual Pack',
    category: 'Smart Wi-Fi',
    cameras_count: 2,
    resolution: '3MP Pan/Tilt + Two-Way Audio',
    storage: '256GB MicroSD (2x 128GB)',
    price: 39500,
    warranty_months: 12,
    description: 'Quick wireless installation with 360-degree tracking, siren alarm, and cloud/SD recording.',
    image_url: null,
  },
  {
    id: 2,
    name: 'Starter Home 4-Cam HD Kit',
    category: 'Home Security',
    cameras_count: 4,
    resolution: '2MP Full HD ColorVU',
    storage: '1TB Surveillance HDD',
    price: 68500,
    warranty_months: 24,
    description: '4 Full-Color Night Vision cameras, 4CH DVR, 1TB HDD, mobile app setup, and clean cabling across Chavakachcheri.',
    image_url: null,
  },
  {
    id: 3,
    name: 'Pro Business 8-Cam IP PoE',
    category: 'Commercial',
    cameras_count: 8,
    resolution: '4MP 2K IP PoE',
    storage: '2TB Surveillance HDD',
    price: 148000,
    warranty_months: 36,
    description: '8 weatherproof IP67 PoE dome & bullet cameras, 8CH NVR, 2TB HDD, motion alerts, and remote desktop/mobile viewing.',
    image_url: null,
  },
  {
    id: 4,
    name: 'Enterprise 16-Cam Warehouse',
    category: 'Industrial',
    cameras_count: 16,
    resolution: '5MP Ultra HD AI',
    storage: '4TB Surveillance HDD',
    price: 285000,
    warranty_months: 36,
    description: '16 AI human/vehicle detection cameras, 16CH NVR, 4TB HDD, UPS backup ready, and priority on-site support.',
    image_url: null,
  },
];

const FALLBACK_ANNOUNCEMENTS = [
  {
    id: 1,
    title: 'Free Site Survey in Chavakachcheri & Jaffna Peninsula',
    message: 'Book any 4-camera or 8-camera CCTV package this month and receive a complimentary on-site security assessment and mobile app setup. Call 078 8939 927.',
    priority: 'promo',
    created_at: new Date().toISOString(),
  },
];

export default function HomePage() {
  const [packages, setPackages] = useState([]);
  const [products, setProducts] = useState([]);
  const [slides, setSlides] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slideIndex, setSlideIndex] = useState(0);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quoteForm, setQuoteForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    site_address: '',
    camera_count: 4,
    system_type: 'IP PoE / NVR',
    scheduled_date: '',
    notes: '',
  });
  const [quoteStatus, setQuoteStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadPublicData() {
      try {
        const [pkgs, prods, slds, anns] = await Promise.all([
          apiRequest('/public/packages'),
          apiRequest('/public/products'),
          apiRequest('/public/slides'),
          apiRequest('/public/announcements'),
        ]);
        if (active) {
          setPackages(pkgs);
          setProducts(prods);
          setSlides(slds);
          setAnnouncements(anns);
        }
      } catch (err) {
        console.warn('Using static fallback catalog:', err.message);
        if (active) {
          setPackages(FALLBACK_PACKAGES);
          setProducts(FALLBACK_PRODUCTS);
          setAnnouncements(FALLBACK_ANNOUNCEMENTS);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadPublicData();
    const handleRefresh = () => loadPublicData();
    const pollTimer = setInterval(loadPublicData, 5000);
    window.addEventListener('focus', handleRefresh);
    window.addEventListener('storage', handleRefresh);
    return () => {
      active = false;
      clearInterval(pollTimer);
      window.removeEventListener('focus', handleRefresh);
      window.removeEventListener('storage', handleRefresh);
    };
  }, []);

  const heroSlides = useMemo(() => {
    if (slides.length > 0) {
      return slides.map((s) => ({
        badge: s.badge || 'Featured',
        title: s.title,
        subtitle: s.subtitle || '',
        image: resolveImageUrl(s.image_url),
      }));
    }
    const uploadedSlides = [
      ...products
        .filter((p) => p.image_url)
        .map((p) => ({
          badge: p.category || 'CCTV Product',
          title: p.name,
          subtitle: `LKR ${Number(p.price).toLocaleString()} • ${p.warranty_months} Months Warranty`,
          image: resolveImageUrl(p.image_url),
          product: p,
        })),
      ...packages
        .filter((pkg) => pkg.image_url)
        .map((pkg) => ({
          badge: pkg.category || 'Installation Package',
          title: pkg.name,
          subtitle: `LKR ${Number(pkg.price).toLocaleString()} • ${pkg.cameras_count} Cameras`,
          image: resolveImageUrl(pkg.image_url),
          pkg,
        })),
    ];
    return uploadedSlides.length > 0 ? [...uploadedSlides, ...DEFAULT_SLIDES] : DEFAULT_SLIDES;
  }, [slides, products, packages]);

  useEffect(() => {
    setSlideIndex((prev) => (prev >= heroSlides.length ? 0 : prev));
  }, [heroSlides.length]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const currentSlide = heroSlides[slideIndex] || DEFAULT_SLIDES[0];

  const openQuoteModal = (pkg = null) => {
    setSelectedPkg(pkg);
    setQuoteForm((prev) => ({
      ...prev,
      camera_count: pkg ? pkg.cameras_count : 4,
    }));
    setQuoteStatus({ type: '', text: '' });
    setQuoteOpen(true);
  };

  const handleQuoteSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setQuoteStatus({ type: '', text: '' });
    try {
      await apiRequest('/public/quote-request', {
        method: 'POST',
        body: JSON.stringify({
          ...quoteForm,
          package_id: selectedPkg?.id || null,
        }),
      });
      setQuoteStatus({
        type: 'success',
        text: 'Your CCTV installation request has been received! Our team will call you shortly.',
      });
      setQuoteForm({
        customer_name: '',
        customer_phone: '',
        customer_email: '',
        site_address: '',
        camera_count: 4,
        system_type: 'IP PoE / NVR',
        scheduled_date: '',
        notes: '',
      });
    } catch (err) {
      setQuoteStatus({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="hero-pill">
              <ShieldCheck size={16} /> Trusted CCTV Installer in Jaffna
            </div>
            <h1>Smart Surveillance Protection for Homes &amp; Businesses</h1>
            <p>
              {COMPANY_DETAILS.name} delivers crystal-clear HD &amp; IP CCTV camera installations,
              mobile remote viewing, NVR/DVR setup, and reliable maintenance across Chavakachcheri.
            </p>
            <div className="hero-actions">
              <button type="button" className="btn btn-primary" onClick={() => openQuoteModal(null)}>
                <PhoneCall size={17} /> Book Free Site Survey
              </button>
            </div>
          </div>

          {/* Hero Slideshow (iPhone Glass Theme) */}
          <div
            style={{
              padding: 18,
              position: 'relative',
              overflow: 'hidden',
              borderRadius: 28,
              background: 'rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(24px) saturate(160%)',
              WebkitBackdropFilter: 'blur(24px) saturate(160%)',
              boxShadow: '0 24px 60px rgba(2, 6, 23, 0.35)',
              border: 'none',
            }}
          >
            <div
              style={{
                position: 'relative',
                height: 250,
                borderRadius: 20,
                overflow: 'hidden',
                background: 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 14,
                border: 'none',
                cursor: currentSlide.product || currentSlide.pkg ? 'pointer' : 'default',
              }}
              onClick={() => {
                if (currentSlide.product) setSelectedProduct(currentSlide.product);
                else if (currentSlide.pkg) openQuoteModal(currentSlide.pkg);
              }}
            >
              {currentSlide.image ? (
                <img
                  src={currentSlide.image}
                  alt={currentSlide.title}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    borderRadius: 18,
                  }}
                />
              ) : (
                <div style={{ textAlign: 'center', color: '#bae6fd', padding: 20 }}>
                  <Camera size={54} style={{ marginBottom: 10 }} />
                  <div style={{ fontWeight: 700, fontSize: '1rem', color: '#ffffff' }}>
                    {COMPANY_DETAILS.name}
                  </div>
                </div>
              )}

              <button
                type="button"
                aria-label="Previous slide"
                onClick={(e) => {
                  e.stopPropagation();
                  setSlideIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
                }}
                style={{
                  position: 'absolute',
                  left: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  border: 'none',
                  background: 'rgba(255, 255, 255, 0.18)',
                  backdropFilter: 'blur(12px)',
                  WebkitBackdropFilter: 'blur(12px)',
                  color: '#ffffff',
                  display: 'grid',
                  placeItems: 'center',
                  cursor: 'pointer',
                }}
              >
                <ChevronLeft size={18} />
              </button>

              <button
                type="button"
                aria-label="Next slide"
                onClick={(e) => {
                  e.stopPropagation();
                  setSlideIndex((prev) => (prev + 1) % heroSlides.length);
                }}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  border: 'none',
                  background: 'rgba(255, 255, 255, 0.18)',
                  backdropFilter: 'blur(12px)',
                  WebkitBackdropFilter: 'blur(12px)',
                  color: '#ffffff',
                  display: 'grid',
                  placeItems: 'center',
                  cursor: 'pointer',
                }}
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div>
                <span
                  style={{
                    display: 'inline-block',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    color: '#67e8f9',
                    marginBottom: 4,
                  }}
                >
                  {currentSlide.badge}
                </span>
                <div style={{ fontWeight: 700, fontSize: '1.02rem', color: '#ffffff' }}>
                  {currentSlide.title}
                </div>
                <div style={{ fontSize: '0.84rem', color: '#cbd5e1', marginTop: 2 }}>
                  {currentSlide.subtitle}
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: 7,
                marginTop: 14,
              }}
            >
              {heroSlides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Go to slide ${idx + 1}`}
                  onClick={() => setSlideIndex(idx)}
                  style={{
                    width: idx === slideIndex ? 22 : 8,
                    height: 8,
                    borderRadius: 999,
                    border: 'none',
                    background: idx === slideIndex ? '#06b6d4' : 'rgba(255, 255, 255, 0.3)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CCTV Products */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2>
                <Package size={22} style={{ display: 'inline', marginRight: 8, color: '#0284c7' }} />
                CCTV Products &amp; Equipment
              </h2>
              <p>Individual cameras, NVR/DVR recorders, and smart security hardware</p>
            </div>
          </div>

          {loading ? (
            <div className="card">Loading products...</div>
          ) : products.length === 0 ? (
            <div className="card">No products available at the moment.</div>
          ) : (
            <div className="grid-4">
              {products.map((prod) => (
                <div key={prod.id} className="card package-card">
                  <div>
                    <div
                      style={{
                        height: 160,
                        borderRadius: 10,
                        overflow: 'hidden',
                        background: prod.image_url ? '#ffffff' : '#f1f5f9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: 14,
                        border: '1px solid #e2e8f0',
                      }}
                    >
                      {prod.image_url ? (
                        <img
                          src={resolveImageUrl(prod.image_url)}
                          alt={prod.name}
                          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        />
                      ) : (
                        <div style={{ textAlign: 'center', color: '#94a3b8' }}>
                          <Camera size={36} />
                          <div style={{ fontSize: '0.78rem', marginTop: 6 }}>No Photo Uploaded</div>
                        </div>
                      )}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 8,
                        gap: 8,
                      }}
                    >
                      <span className="badge badge-info">{prod.category}</span>
                      <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
                        {prod.warranty_months} Months Warranty
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: 4 }}>
                      {prod.name}
                    </h3>
                    {(prod.brand || prod.model_number) && (
                      <div style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 8 }}>
                        {[prod.brand, prod.model_number].filter(Boolean).join(' • ')}
                      </div>
                    )}
                    <div className="package-price">
                      LKR {Number(prod.price).toLocaleString()}
                    </div>
                    {prod.description && (
                      <p style={{ fontSize: '0.86rem', color: '#475569', marginTop: 8 }}>
                        {prod.description}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setSelectedProduct(prod)}
                  >
                    <Eye size={16} /> View Product Details
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CCTV Packages */}
      <section className="section" style={{ paddingTop: 10 }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2>CCTV Installation Packages</h2>
              <p>Complete camera kits with professional cabling, HDD storage, and phone app setup</p>
            </div>
          </div>

          {loading ? (
            <div className="card">Loading CCTV packages...</div>
          ) : (
            <div className="grid-4">
              {packages.map((pkg) => (
                <div key={pkg.id} className="card package-card">
                  <div>
                    {pkg.image_url && (
                      <div
                        style={{
                          height: 160,
                          borderRadius: 10,
                          overflow: 'hidden',
                          background: '#ffffff',
                          marginBottom: 14,
                          border: '1px solid #e2e8f0',
                        }}
                      >
                        <img
                          src={resolveImageUrl(pkg.image_url)}
                          alt={pkg.name}
                          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        />
                      </div>
                    )}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 8,
                        gap: 10,
                      }}
                    >
                      <span className="badge badge-info">{pkg.category}</span>
                      <span style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 600 }}>
                        {pkg.warranty_months} Months Warranty
                      </span>
                    </div>
                    <h3 style={{ fontSize: '1.18rem', fontWeight: 800, marginBottom: 6 }}>
                      {pkg.name}
                    </h3>
                    <div className="package-price">
                      LKR {Number(pkg.price).toLocaleString()}
                    </div>
                    <ul className="package-specs">
                      <li>
                        <Camera size={15} color="#0284c7" /> {pkg.cameras_count} Cameras ({pkg.resolution})
                      </li>
                      <li>
                        <HardDrive size={15} color="#0284c7" /> {pkg.storage}
                      </li>
                      <li>
                        <CheckCircle2 size={15} color="#059669" /> Mobile App Live View &amp; Playback
                      </li>
                    </ul>
                    <p style={{ fontSize: '0.88rem', color: '#475569' }}>{pkg.description}</p>
                  </div>

                  <button
                    type="button"
                    className="btn btn-dark"
                    onClick={() => openQuoteModal(pkg)}
                  >
                    Request This Package
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Announcements */}
      <section className="section" style={{ paddingTop: 10 }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2>
                <Megaphone size={22} style={{ display: 'inline', marginRight: 8, color: '#0284c7' }} />
                Company Announcements
              </h2>
              <p>Latest offers, service advisories, and updates from {COMPANY_DETAILS.name}</p>
            </div>
          </div>

          {loading ? (
            <div className="card">Loading announcements...</div>
          ) : announcements.length === 0 ? (
            <div className="card">No active announcements at the moment.</div>
          ) : (
            <div className="announcement-list">
              {announcements.map((item) => (
                <div key={item.id} className={`announcement-item priority-${item.priority}`}>
                  <div>
                    <div className="announcement-title">
                      <Bell size={16} />
                      <span>{item.title}</span>
                      <span className={`badge badge-${item.priority}`}>
                        {item.priority.toUpperCase()}
                      </span>
                    </div>
                    <p className="announcement-msg">{item.message}</p>
                  </div>
                  <span style={{ fontSize: '0.78rem', color: '#64748b', whiteSpace: 'nowrap' }}>
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="modal-backdrop" onClick={() => setSelectedProduct(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedProduct.name}</h3>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => setSelectedProduct(null)}
              >
                Close
              </button>
            </div>

            <div
              style={{
                height: 240,
                borderRadius: 10,
                overflow: 'hidden',
                background: '#f1f5f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
                border: '1px solid #e2e8f0',
              }}
            >
              {selectedProduct.image_url ? (
                <img
                  src={resolveImageUrl(selectedProduct.image_url)}
                  alt={selectedProduct.name}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              ) : (
                <div style={{ textAlign: 'center', color: '#94a3b8' }}>
                  <Camera size={44} />
                  <div style={{ fontSize: '0.85rem', marginTop: 6 }}>No Product Photo</div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
              <span className="badge badge-info">{selectedProduct.category}</span>
              {selectedProduct.brand && (
                <span className="badge badge-pending">Brand: {selectedProduct.brand}</span>
              )}
              {selectedProduct.model_number && (
                <span className="badge badge-pending">Model: {selectedProduct.model_number}</span>
              )}
              <span className="badge badge-completed">
                {selectedProduct.warranty_months} Months Warranty
              </span>
            </div>

            <div className="package-price" style={{ marginBottom: 12 }}>
              LKR {Number(selectedProduct.price).toLocaleString()}
            </div>

            {selectedProduct.specs && (
              <div style={{ marginBottom: 12 }}>
                <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: 4 }}>
                  Key Specifications
                </strong>
                <p style={{ fontSize: '0.88rem', color: '#334155' }}>{selectedProduct.specs}</p>
              </div>
            )}

            {selectedProduct.description && (
              <div style={{ marginBottom: 16 }}>
                <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: 4 }}>
                  Description
                </strong>
                <p style={{ fontSize: '0.88rem', color: '#475569' }}>{selectedProduct.description}</p>
              </div>
            )}

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const prod = selectedProduct;
                setSelectedProduct(null);
                setQuoteForm((prev) => ({
                  ...prev,
                  notes: `Interested in product: ${prod.name}${prod.model_number ? ` (${prod.model_number})` : ''
                    }`,
                }));
                openQuoteModal(null);
              }}
            >
              <PhoneCall size={16} /> Request Quote for This Product
            </button>
          </div>
        </div>
      )}

      {/* Quote Request Modal */}
      {quoteOpen && (
        <div className="modal-backdrop" onClick={() => setQuoteOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {selectedPkg
                  ? `Request Package: ${selectedPkg.name}`
                  : 'Request CCTV Installation / Site Survey'}
              </h3>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => setQuoteOpen(false)}
              >
                Close
              </button>
            </div>

            {quoteStatus.text && (
              <div
                className={`alert ${quoteStatus.type === 'success' ? 'alert-success' : 'alert-error'
                  }`}
              >
                {quoteStatus.text}
              </div>
            )}

            <form onSubmit={handleQuoteSubmit} className="form-grid">
              <div className="form-row-2">
                <div className="field">
                  <label>Your Name *</label>
                  <input
                    className="input"
                    required
                    value={quoteForm.customer_name}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, customer_name: e.target.value })
                    }
                    placeholder="e.g., K. Senthuran"
                  />
                </div>
                <div className="field">
                  <label>Phone Number *</label>
                  <input
                    className="input"
                    required
                    value={quoteForm.customer_phone}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, customer_phone: e.target.value })
                    }
                    placeholder="07X XXX XXXX"
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="field">
                  <label>Email Address</label>
                  <input
                    type="email"
                    className="input"
                    value={quoteForm.customer_email}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, customer_email: e.target.value })
                    }
                    placeholder="you@example.com"
                  />
                </div>
                <div className="field">
                  <label>Preferred Survey Date</label>
                  <input
                    type="date"
                    className="input"
                    value={quoteForm.scheduled_date}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, scheduled_date: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="field">
                <label>Installation Address *</label>
                <input
                  className="input"
                  required
                  value={quoteForm.site_address}
                  onChange={(e) =>
                    setQuoteForm({ ...quoteForm, site_address: e.target.value })
                  }
                  placeholder="Street, Chavakachcheri"
                />
              </div>

              <div className="form-row-2">
                <div className="field">
                  <label>Number of Cameras</label>
                  <input
                    type="number"
                    min="1"
                    max="64"
                    className="input"
                    value={quoteForm.camera_count}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, camera_count: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>System Type</label>
                  <select
                    className="select"
                    value={quoteForm.system_type}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, system_type: e.target.value })
                    }
                  >
                    <option value="IP PoE / NVR">IP PoE / NVR</option>
                    <option value="ColorVU HD DVR">ColorVU HD DVR</option>
                    <option value="Wireless Wi-Fi PTZ">Wireless Wi-Fi PTZ</option>
                    <option value="Solar 4G CCTV">Solar 4G CCTV</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label>Additional Notes</label>
                <textarea
                  className="textarea"
                  value={quoteForm.notes}
                  onChange={(e) => setQuoteForm({ ...quoteForm, notes: e.target.value })}
                  placeholder="Describe indoor/outdoor coverage or special requirements..."
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Send size={16} /> {submitting ? 'Submitting...' : 'Submit Installation Request'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
