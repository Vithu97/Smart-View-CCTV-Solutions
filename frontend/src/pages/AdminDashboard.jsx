import { useCallback, useEffect, useState } from 'react';
import {
  Camera,
  Edit3,
  Eye,
  Megaphone,
  MessageSquare,
  Package,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { apiRequest, COMPANY_DETAILS } from '../api/client';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = ['Pending', 'Site Survey', 'In Progress', 'Completed', 'Maintenance'];

function badgeClass(val) {
  switch (val) {
    case 'Completed':
    case 'Resolved':
    case 'promo':
      return 'badge-completed';
    case 'In Progress':
      return 'badge-progress';
    case 'Site Survey':
    case 'Contacted':
    case 'info':
      return 'badge-info';
    case 'Maintenance':
      return 'badge-maintenance';
    case 'urgent':
      return 'badge-urgent';
    default:
      return 'badge-pending';
  }
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('installations');
  const [stats, setStats] = useState({});
  const [installations, setInstallations] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [packages, setPackages] = useState([]);
  const [products, setProducts] = useState([]);
  const [slides, setSlides] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState({ type: '', text: '' });

  // Filters for installations
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modals: view, add/edit installation, announcement, package, product, slide, inquiry reply
  const [viewInstall, setViewInstall] = useState(null);
  const [installModal, setInstallModal] = useState(null); // null | { mode: 'create'|'edit', data }
  const [announceModal, setAnnounceModal] = useState(null); // null | { mode: 'create'|'edit', data }
  const [packageModal, setPackageModal] = useState(null); // null | { mode: 'create'|'edit', data }
  const [productModal, setProductModal] = useState(null); // null | { mode: 'create'|'edit', data }
  const [slideModal, setSlideModal] = useState(null); // null | { mode: 'create'|'edit', data }
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [inquiryModal, setInquiryModal] = useState(null); // null | inquiry object

  const loadAll = useCallback(async () => {
    try {
      const [s, inst, anns, pkgs, prods, slds, inqs, custs] = await Promise.all([
        apiRequest('/admin/stats'),
        apiRequest('/admin/installations'),
        apiRequest('/admin/announcements'),
        apiRequest('/admin/packages'),
        apiRequest('/admin/products'),
        apiRequest('/admin/slides'),
        apiRequest('/admin/inquiries'),
        apiRequest('/admin/customers'),
      ]);
      setStats(s);
      setInstallations(inst);
      setAnnouncements(anns);
      setPackages(pkgs);
      setProducts(prods);
      setSlides(slds);
      setInquiries(inqs);
      setCustomers(custs);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const notifySuccess = (text) => setNotice({ type: 'success', text });
  const notifyError = (text) => setNotice({ type: 'error', text });

  // Installation CRUD
  const openCreateInstall = () => {
    setInstallModal({
      mode: 'create',
      data: {
        customer_name: '',
        customer_phone: '',
        customer_email: '',
        site_address: '',
        package_id: '',
        camera_count: 4,
        system_type: 'IP PoE / NVR',
        status: 'Pending',
        scheduled_date: '',
        total_amount: '',
        notes: '',
      },
    });
  };

  const openEditInstall = (item) => {
    setInstallModal({
      mode: 'edit',
      data: {
        ...item,
        package_id: item.package_id || '',
        scheduled_date: item.scheduled_date ? String(item.scheduled_date).slice(0, 10) : '',
      },
    });
  };

  const saveInstall = async (e) => {
    e.preventDefault();
    try {
      const { mode, data } = installModal;
      if (mode === 'create') {
        await apiRequest('/admin/installations', {
          method: 'POST',
          body: JSON.stringify(data),
        });
        notifySuccess('Installation record created.');
      } else {
        await apiRequest(`/admin/installations/${data.id}`, {
          method: 'PUT',
          body: JSON.stringify(data),
        });
        notifySuccess(`Installation #${data.id} updated.`);
      }
      setInstallModal(null);
      loadAll();
    } catch (err) {
      notifyError(err.message);
    }
  };

  const deleteInstall = async (id) => {
    if (!window.confirm(`Delete installation #${id}? This cannot be undone.`)) return;
    try {
      await apiRequest(`/admin/installations/${id}`, { method: 'DELETE' });
      notifySuccess(`Installation #${id} deleted.`);
      loadAll();
    } catch (err) {
      notifyError(err.message);
    }
  };

  // Announcement CRUD
  const openCreateAnnouncement = () => {
    setAnnounceModal({
      mode: 'create',
      data: { title: '', message: '', priority: 'info', is_active: true },
    });
  };

  const openEditAnnouncement = (item) => {
    setAnnounceModal({
      mode: 'edit',
      data: { ...item, is_active: Boolean(item.is_active) },
    });
  };

  const saveAnnouncement = async (e) => {
    e.preventDefault();
    try {
      const { mode, data } = announceModal;
      if (mode === 'create') {
        await apiRequest('/admin/announcements', {
          method: 'POST',
          body: JSON.stringify(data),
        });
        notifySuccess('Announcement published.');
      } else {
        await apiRequest(`/admin/announcements/${data.id}`, {
          method: 'PUT',
          body: JSON.stringify(data),
        });
        notifySuccess('Announcement updated.');
      }
      setAnnounceModal(null);
      loadAll();
    } catch (err) {
      notifyError(err.message);
    }
  };

  const toggleAnnouncementActive = async (item) => {
    try {
      await apiRequest(`/admin/announcements/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: item.title,
          message: item.message,
          priority: item.priority,
          is_active: !item.is_active,
        }),
      });
      notifySuccess(`Announcement "${item.title}" ${item.is_active ? 'hidden' : 'activated'}.`);
      loadAll();
    } catch (err) {
      notifyError(err.message);
    }
  };

  const deleteAnnouncement = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await apiRequest(`/admin/announcements/${id}`, { method: 'DELETE' });
      notifySuccess('Announcement deleted.');
      loadAll();
    } catch (err) {
      notifyError(err.message);
    }
  };

  // Package CRUD
  const openCreatePackage = () => {
    setPackageModal({
      mode: 'create',
      data: {
        name: '',
        category: 'Home Security',
        cameras_count: 4,
        resolution: '4MP 2K IP PoE',
        storage: '1TB Surveillance HDD',
        price: 75000,
        warranty_months: 24,
        description: '',
        image_url: '',
        is_active: true,
      },
    });
  };

  const openEditPackage = (item) => {
    setPackageModal({
      mode: 'edit',
      data: { ...item, image_url: item.image_url || '', is_active: Boolean(item.is_active) },
    });
  };

  const savePackage = async (e) => {
    e.preventDefault();
    try {
      const { mode, data } = packageModal;
      if (mode === 'create') {
        await apiRequest('/admin/packages', {
          method: 'POST',
          body: JSON.stringify(data),
        });
        notifySuccess('CCTV package added.');
      } else {
        await apiRequest(`/admin/packages/${data.id}`, {
          method: 'PUT',
          body: JSON.stringify(data),
        });
        notifySuccess('CCTV package updated.');
      }
      setPackageModal(null);
      loadAll();
    } catch (err) {
      notifyError(err.message);
    }
  };

  const deletePackage = async (id) => {
    if (!window.confirm('Delete this CCTV package?')) return;
    try {
      await apiRequest(`/admin/packages/${id}`, { method: 'DELETE' });
      notifySuccess('CCTV package deleted.');
      loadAll();
    } catch (err) {
      notifyError(err.message);
    }
  };

  // Product CRUD & Admin-only photo upload
  const openCreateProduct = () => {
    setProductModal({
      mode: 'create',
      data: {
        name: '',
        category: 'IP Camera',
        brand: 'Hikvision',
        model_number: '',
        price: 15000,
        warranty_months: 24,
        specs: '',
        description: '',
        image_url: '',
        is_active: true,
      },
    });
  };

  const openEditProduct = (item) => {
    setProductModal({
      mode: 'edit',
      data: { ...item, image_url: item.image_url || '', is_active: Boolean(item.is_active) },
    });
  };

  const uploadPhotoFile = (file, onUploaded, successText) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      notifyError('Photo must be 5MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      setUploadingPhoto(true);
      try {
        const res = await apiRequest('/admin/upload', {
          method: 'POST',
          body: JSON.stringify({
            filename: file.name,
            dataUrl: reader.result,
          }),
        });
        onUploaded(res.url);
        notifySuccess(successText);
      } catch (err) {
        notifyError(err.message);
      } finally {
        setUploadingPhoto(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoUpload = (e) => {
    uploadPhotoFile(
      e.target.files?.[0],
      (url) =>
        setProductModal((prev) =>
          prev ? { ...prev, data: { ...prev.data, image_url: url } } : prev
        ),
      'Product photo uploaded.'
    );
  };

  const handlePackagePhotoUpload = (e) => {
    uploadPhotoFile(
      e.target.files?.[0],
      (url) =>
        setPackageModal((prev) =>
          prev ? { ...prev, data: { ...prev.data, image_url: url } } : prev
        ),
      'Package photo uploaded.'
    );
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    try {
      const { mode, data } = productModal;
      if (mode === 'create') {
        await apiRequest('/admin/products', {
          method: 'POST',
          body: JSON.stringify(data),
        });
        notifySuccess('Product added.');
      } else {
        await apiRequest(`/admin/products/${data.id}`, {
          method: 'PUT',
          body: JSON.stringify(data),
        });
        notifySuccess('Product updated.');
      }
      setProductModal(null);
      loadAll();
    } catch (err) {
      notifyError(err.message);
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await apiRequest(`/admin/products/${id}`, { method: 'DELETE' });
      notifySuccess('Product deleted.');
      loadAll();
    } catch (err) {
      notifyError(err.message);
    }
  };

  // Slideshow CRUD & Admin photo upload
  const openCreateSlide = () => {
    setSlideModal({
      mode: 'create',
      data: {
        title: '',
        subtitle: '',
        badge: 'Featured',
        image_url: '',
        sort_order: slides.length + 1,
        is_active: true,
      },
    });
  };

  const openEditSlide = (item) => {
    setSlideModal({
      mode: 'edit',
      data: { ...item, image_url: item.image_url || '', is_active: Boolean(item.is_active) },
    });
  };

  const handleSlidePhotoUpload = (e) => {
    uploadPhotoFile(
      e.target.files?.[0],
      (url) =>
        setSlideModal((prev) =>
          prev ? { ...prev, data: { ...prev.data, image_url: url } } : prev
        ),
      'Slideshow photo uploaded.'
    );
  };

  const saveSlide = async (e) => {
    e.preventDefault();
    if (!slideModal.data.image_url) {
      notifyError('Please upload a slideshow photo.');
      return;
    }
    try {
      const { mode, data } = slideModal;
      if (mode === 'create') {
        await apiRequest('/admin/slides', {
          method: 'POST',
          body: JSON.stringify(data),
        });
        notifySuccess('Slideshow image added.');
      } else {
        await apiRequest(`/admin/slides/${data.id}`, {
          method: 'PUT',
          body: JSON.stringify(data),
        });
        notifySuccess('Slideshow image updated.');
      }
      setSlideModal(null);
      loadAll();
    } catch (err) {
      notifyError(err.message);
    }
  };

  const deleteSlide = async (id) => {
    if (!window.confirm('Delete this slideshow image?')) return;
    try {
      await apiRequest(`/admin/slides/${id}`, { method: 'DELETE' });
      notifySuccess('Slideshow image deleted.');
      loadAll();
    } catch (err) {
      notifyError(err.message);
    }
  };

  // Inquiry update & delete
  const saveInquiryUpdate = async (e) => {
    e.preventDefault();
    try {
      await apiRequest(`/admin/inquiries/${inquiryModal.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          status: inquiryModal.status,
          admin_reply: inquiryModal.admin_reply,
        }),
      });
      notifySuccess(`Inquiry #${inquiryModal.id} updated.`);
      setInquiryModal(null);
      loadAll();
    } catch (err) {
      notifyError(err.message);
    }
  };

  const deleteInquiry = async (id) => {
    if (!window.confirm('Delete this customer inquiry?')) return;
    try {
      await apiRequest(`/admin/inquiries/${id}`, { method: 'DELETE' });
      notifySuccess('Inquiry deleted.');
      loadAll();
    } catch (err) {
      notifyError(err.message);
    }
  };

  const deleteCustomer = async (id, name) => {
    if (!window.confirm(`Delete customer account "${name}"?`)) return;
    try {
      await apiRequest(`/admin/customers/${id}`, { method: 'DELETE' });
      notifySuccess(`Customer "${name}" removed.`);
      loadAll();
    } catch (err) {
      notifyError(err.message);
    }
  };

  const filteredInstallations = installations.filter((inst) => {
    const matchesStatus = statusFilter === 'All' || inst.status === statusFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      inst.customer_name?.toLowerCase().includes(q) ||
      inst.customer_phone?.toLowerCase().includes(q) ||
      inst.site_address?.toLowerCase().includes(q) ||
      inst.package_name?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="dashboard-wrap">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Admin Dashboard — {COMPANY_DETAILS.name}</h1>
            <p>
              Signed in as <strong>{user?.name}</strong> &bull; {COMPANY_DETAILS.address}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={openCreateInstall}>
              <Plus size={16} /> Add Installation
            </button>
            <button
              type="button"
              className="btn btn-outline-light"
              onClick={openCreateAnnouncement}
            >
              <Megaphone size={16} /> New Announcement
            </button>
          </div>
        </div>

        {notice.text && (
          <div className={`alert ${notice.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            {notice.text}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid-4" style={{ marginBottom: 22 }}>
          <div className="stat-card">
            <div className="stat-label">Total Installations</div>
            <div className="stat-value">{stats.totalInstallations ?? 0}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pending Requests</div>
            <div className="stat-value">{stats.pendingInstallations ?? 0}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Active Announcements</div>
            <div className="stat-value">{stats.activeAnnouncements ?? 0}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Value (LKR)</div>
            <div className="stat-value">
              {Number(stats.totalValue || 0).toLocaleString()}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${tab === 'installations' ? 'active' : ''}`}
            onClick={() => setTab('installations')}
          >
            <Camera size={16} /> Installations ({installations.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'announcements' ? 'active' : ''}`}
            onClick={() => setTab('announcements')}
          >
            <Megaphone size={16} /> Announcements ({announcements.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'packages' ? 'active' : ''}`}
            onClick={() => setTab('packages')}
          >
            <Package size={16} /> CCTV Packages ({packages.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'products' ? 'active' : ''}`}
            onClick={() => setTab('products')}
          >
            <Camera size={16} /> Products ({products.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'slides' ? 'active' : ''}`}
            onClick={() => setTab('slides')}
          >
            <Eye size={16} /> Slideshow ({slides.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'inquiries' ? 'active' : ''}`}
            onClick={() => setTab('inquiries')}
          >
            <MessageSquare size={16} /> Inquiries ({inquiries.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'customers' ? 'active' : ''}`}
            onClick={() => setTab('customers')}
          >
            <Users size={16} /> Customers ({customers.length})
          </button>
        </div>

        {loading ? (
          <div className="card">Loading Admin Dashboard data...</div>
        ) : tab === 'installations' ? (
          <div className="card">
            <div className="toolbar">
              <div className="toolbar-filters">
                <div style={{ position: 'relative', minWidth: 240, flex: 1, maxWidth: 340 }}>
                  <Search
                    size={16}
                    style={{ position: 'absolute', left: 10, top: 12, color: '#64748b' }}
                  />
                  <input
                    className="input"
                    style={{ paddingLeft: 34 }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search customer, phone, address..."
                  />
                </div>
                <select
                  className="select"
                  style={{ width: 180 }}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Statuses</option>
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <button type="button" className="btn btn-primary" onClick={openCreateInstall}>
                <Plus size={16} /> Add Installation
              </button>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Customer</th>
                    <th>Site Address</th>
                    <th>Package / Cameras</th>
                    <th>Scheduled</th>
                    <th>Amount (LKR)</th>
                    <th>Status</th>
                    <th>Actions (View / Edit / Delete)</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInstallations.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', color: '#64748b' }}>
                        No installation records match your filter.
                      </td>
                    </tr>
                  ) : (
                    filteredInstallations.map((inst) => (
                      <tr key={inst.id}>
                        <td>#{inst.id}</td>
                        <td>
                          <strong>{inst.customer_name}</strong>
                          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                            {inst.customer_phone}
                          </div>
                        </td>
                        <td>{inst.site_address}</td>
                        <td>
                          <div>{inst.package_name || 'Custom Setup'}</div>
                          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                            {inst.camera_count} cams &bull; {inst.system_type}
                          </div>
                        </td>
                        <td>
                          {inst.scheduled_date
                            ? String(inst.scheduled_date).slice(0, 10)
                            : '—'}
                        </td>
                        <td>{Number(inst.total_amount || 0).toLocaleString()}</td>
                        <td>
                          <span className={`badge ${badgeClass(inst.status)}`}>{inst.status}</span>
                        </td>
                        <td>
                          <div className="action-group">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline"
                              onClick={() => setViewInstall(inst)}
                            >
                              <Eye size={14} /> View
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-primary"
                              onClick={() => openEditInstall(inst)}
                            >
                              <Edit3 size={14} /> Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-danger"
                              onClick={() => deleteInstall(inst.id)}
                            >
                              <Trash2 size={14} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : tab === 'announcements' ? (
          <div className="card">
            <div className="toolbar">
              <h2 style={{ fontSize: '1.12rem', fontWeight: 800 }}>
                Announcements Management
              </h2>
              <button type="button" className="btn btn-primary" onClick={openCreateAnnouncement}>
                <Plus size={16} /> Create Announcement
              </button>
            </div>

            <div className="announcement-list">
              {announcements.map((item) => (
                <div key={item.id} className={`announcement-item priority-${item.priority}`}>
                  <div style={{ flex: 1 }}>
                    <div className="announcement-title">
                      <span>{item.title}</span>
                      <span className={`badge ${badgeClass(item.priority)}`}>
                        {item.priority.toUpperCase()}
                      </span>
                      <span
                        className={`badge ${item.is_active ? 'badge-active' : 'badge-inactive'}`}
                      >
                        {item.is_active ? 'Active' : 'Hidden'}
                      </span>
                    </div>
                    <p className="announcement-msg">{item.message}</p>
                  </div>
                  <div className="action-group">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={() => toggleAnnouncementActive(item)}
                    >
                      {item.is_active ? 'Hide' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => openEditAnnouncement(item)}
                    >
                      <Edit3 size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => deleteAnnouncement(item.id)}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : tab === 'packages' ? (
          <div className="card">
            <div className="toolbar">
              <h2 style={{ fontSize: '1.12rem', fontWeight: 800 }}>CCTV Packages Catalog</h2>
              <button type="button" className="btn btn-primary" onClick={openCreatePackage}>
                <Plus size={16} /> Add CCTV Package
              </button>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Photo</th>
                    <th>Package Name</th>
                    <th>Category</th>
                    <th>Cameras</th>
                    <th>Resolution / Storage</th>
                    <th>Price (LKR)</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {packages.map((pkg) => (
                    <tr key={pkg.id}>
                      <td>
                        {pkg.image_url ? (
                          <img
                            src={pkg.image_url}
                            alt={pkg.name}
                            style={{
                              width: 52,
                              height: 40,
                              objectFit: 'cover',
                              borderRadius: 6,
                              border: '1px solid #e2e8f0',
                            }}
                          />
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>No photo</span>
                        )}
                      </td>
                      <td>
                        <strong>{pkg.name}</strong>
                      </td>
                      <td>{pkg.category}</td>
                      <td>{pkg.cameras_count}</td>
                      <td>
                        <div>{pkg.resolution}</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{pkg.storage}</div>
                      </td>
                      <td>{Number(pkg.price).toLocaleString()}</td>
                      <td>
                        <span
                          className={`badge ${pkg.is_active ? 'badge-active' : 'badge-inactive'}`}
                        >
                          {pkg.is_active ? 'Active' : 'Hidden'}
                        </span>
                      </td>
                      <td>
                        <div className="action-group">
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() => openEditPackage(pkg)}
                          >
                            <Edit3 size={14} /> Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => deletePackage(pkg.id)}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : tab === 'products' ? (
          <div className="card">
            <div className="toolbar">
              <h2 style={{ fontSize: '1.12rem', fontWeight: 800 }}>
                CCTV Products &amp; Photo Management
              </h2>
              <button type="button" className="btn btn-primary" onClick={openCreateProduct}>
                <Plus size={16} /> Add Product
              </button>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Photo</th>
                    <th>Product Name</th>
                    <th>Category</th>
                    <th>Brand / Model</th>
                    <th>Price (LKR)</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((prod) => (
                    <tr key={prod.id}>
                      <td>
                        {prod.image_url ? (
                          <img
                            src={prod.image_url}
                            alt={prod.name}
                            style={{
                              width: 52,
                              height: 40,
                              objectFit: 'cover',
                              borderRadius: 6,
                              border: '1px solid #e2e8f0',
                            }}
                          />
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>No photo</span>
                        )}
                      </td>
                      <td>
                        <strong>{prod.name}</strong>
                      </td>
                      <td>{prod.category}</td>
                      <td>
                        <div>{prod.brand || '—'}</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                          {prod.model_number || ''}
                        </div>
                      </td>
                      <td>{Number(prod.price).toLocaleString()}</td>
                      <td>
                        <span
                          className={`badge ${prod.is_active ? 'badge-active' : 'badge-inactive'}`}
                        >
                          {prod.is_active ? 'Active' : 'Hidden'}
                        </span>
                      </td>
                      <td>
                        <div className="action-group">
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() => openEditProduct(prod)}
                          >
                            <Edit3 size={14} /> Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => deleteProduct(prod.id)}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : tab === 'slides' ? (
          <div className="card">
            <div className="toolbar">
              <h2 style={{ fontSize: '1.12rem', fontWeight: 800 }}>
                Hero Slideshow Images (Admin Upload)
              </h2>
              <button type="button" className="btn btn-primary" onClick={openCreateSlide}>
                <Plus size={16} /> Add Slide Photo
              </button>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Photo</th>
                    <th>Title</th>
                    <th>Badge</th>
                    <th>Order</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {slides.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <img
                          src={s.image_url}
                          alt={s.title}
                          style={{
                            width: 68,
                            height: 44,
                            objectFit: 'cover',
                            borderRadius: 6,
                            border: '1px solid #e2e8f0',
                          }}
                        />
                      </td>
                      <td>
                        <strong>{s.title}</strong>
                        {s.subtitle && (
                          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{s.subtitle}</div>
                        )}
                      </td>
                      <td>{s.badge || 'Featured'}</td>
                      <td>{s.sort_order}</td>
                      <td>
                        <span
                          className={`badge ${s.is_active ? 'badge-active' : 'badge-inactive'}`}
                        >
                          {s.is_active ? 'Active' : 'Hidden'}
                        </span>
                      </td>
                      <td>
                        <div className="action-group">
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() => openEditSlide(s)}
                          >
                            <Edit3 size={14} /> Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => deleteSlide(s.id)}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {slides.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: '#64748b', padding: 20 }}>
                        No custom slideshow photos uploaded yet. Click &ldquo;Add Slide Photo&rdquo; to upload.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : tab === 'inquiries' ? (
          <div className="card">
            <h2 style={{ fontSize: '1.12rem', fontWeight: 800, marginBottom: 14 }}>
              Customer Support &amp; Inquiries
            </h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Subject &amp; Message</th>
                    <th>Admin Reply</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.map((inq) => (
                    <tr key={inq.id}>
                      <td>
                        <strong>{inq.name}</strong>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{inq.phone}</div>
                      </td>
                      <td>
                        <strong>{inq.subject}</strong>
                        <div style={{ fontSize: '0.82rem', color: '#475569' }}>{inq.message}</div>
                      </td>
                      <td style={{ maxWidth: 260 }}>{inq.admin_reply || '—'}</td>
                      <td>
                        <span className={`badge ${badgeClass(inq.status)}`}>{inq.status}</span>
                      </td>
                      <td>
                        <div className="action-group">
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() => setInquiryModal({ ...inq })}
                          >
                            <Edit3 size={14} /> Update
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => deleteInquiry(inq.id)}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="card">
            <h2 style={{ fontSize: '1.12rem', fontWeight: 800, marginBottom: 14 }}>
              Registered Customers
            </h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Address</th>
                    <th>Projects</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.name}</strong>
                      </td>
                      <td>{c.email}</td>
                      <td>{c.phone || '—'}</td>
                      <td>{c.address || '—'}</td>
                      <td>{c.installation_count}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => deleteCustomer(c.id, c.name)}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* View Installation Modal */}
        {viewInstall && (
          <div className="modal-backdrop" onClick={() => setViewInstall(null)}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>View Installation #{viewInstall.id}</h3>
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  onClick={() => setViewInstall(null)}
                >
                  Close
                </button>
              </div>
              <div className="info-list">
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">Customer Name</span>
                  <span className="info-value" style={{ color: '#0f172a' }}>
                    {viewInstall.customer_name}
                  </span>
                </div>
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">Phone / Email</span>
                  <span className="info-value" style={{ color: '#0f172a' }}>
                    {viewInstall.customer_phone} {viewInstall.customer_email ? `(${viewInstall.customer_email})` : ''}
                  </span>
                </div>
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">Site Address</span>
                  <span className="info-value" style={{ color: '#0f172a' }}>
                    {viewInstall.site_address}
                  </span>
                </div>
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">Package &amp; Cameras</span>
                  <span className="info-value" style={{ color: '#0f172a' }}>
                    {viewInstall.package_name || 'Custom'} — {viewInstall.camera_count} Cameras (
                    {viewInstall.system_type})
                  </span>
                </div>
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">Status</span>
                  <span className={`badge ${badgeClass(viewInstall.status)}`}>
                    {viewInstall.status}
                  </span>
                </div>
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">Scheduled Date</span>
                  <span className="info-value" style={{ color: '#0f172a' }}>
                    {viewInstall.scheduled_date
                      ? String(viewInstall.scheduled_date).slice(0, 10)
                      : 'Not set'}
                  </span>
                </div>
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">Total Amount</span>
                  <span className="info-value" style={{ color: '#0f172a' }}>
                    LKR {Number(viewInstall.total_amount || 0).toLocaleString()}
                  </span>
                </div>
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">Notes</span>
                  <span className="info-value" style={{ color: '#0f172a' }}>
                    {viewInstall.notes || '—'}
                  </span>
                </div>
              </div>
              <div style={{ marginTop: 18, display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    const item = viewInstall;
                    setViewInstall(null);
                    openEditInstall(item);
                  }}
                >
                  <Edit3 size={15} /> Edit Record
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Create / Edit Installation Modal */}
        {installModal && (
          <div className="modal-backdrop" onClick={() => setInstallModal(null)}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>
                  {installModal.mode === 'create'
                    ? 'Add CCTV Installation'
                    : `Edit Installation #${installModal.data.id}`}
                </h3>
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  onClick={() => setInstallModal(null)}
                >
                  Close
                </button>
              </div>
              <form onSubmit={saveInstall} className="form-grid">
                <div className="form-row-2">
                  <div className="field">
                    <label>Customer Name *</label>
                    <input
                      className="input"
                      required
                      value={installModal.data.customer_name}
                      onChange={(e) =>
                        setInstallModal({
                          ...installModal,
                          data: { ...installModal.data, customer_name: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Customer Phone *</label>
                    <input
                      className="input"
                      required
                      value={installModal.data.customer_phone}
                      onChange={(e) =>
                        setInstallModal({
                          ...installModal,
                          data: { ...installModal.data, customer_phone: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="field">
                    <label>Customer Email</label>
                    <input
                      type="email"
                      className="input"
                      value={installModal.data.customer_email || ''}
                      onChange={(e) =>
                        setInstallModal({
                          ...installModal,
                          data: { ...installModal.data, customer_email: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Package</label>
                    <select
                      className="select"
                      value={installModal.data.package_id}
                      onChange={(e) => {
                        const pkg = packages.find(
                          (p) => String(p.id) === String(e.target.value)
                        );
                        setInstallModal({
                          ...installModal,
                          data: {
                            ...installModal.data,
                            package_id: e.target.value,
                            package_name: pkg ? pkg.name : '',
                            camera_count: pkg ? pkg.cameras_count : installModal.data.camera_count,
                            total_amount: pkg ? pkg.price : installModal.data.total_amount,
                          },
                        });
                      }}
                    >
                      <option value="">Custom Setup</option>
                      {packages.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="field">
                  <label>Site Address *</label>
                  <input
                    className="input"
                    required
                    value={installModal.data.site_address}
                    onChange={(e) =>
                      setInstallModal({
                        ...installModal,
                        data: { ...installModal.data, site_address: e.target.value },
                      })
                    }
                  />
                </div>

                <div className="form-row-2">
                  <div className="field">
                    <label>Camera Count</label>
                    <input
                      type="number"
                      min="1"
                      className="input"
                      value={installModal.data.camera_count}
                      onChange={(e) =>
                        setInstallModal({
                          ...installModal,
                          data: { ...installModal.data, camera_count: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label>System Type</label>
                    <input
                      className="input"
                      value={installModal.data.system_type}
                      onChange={(e) =>
                        setInstallModal({
                          ...installModal,
                          data: { ...installModal.data, system_type: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="field">
                    <label>Status</label>
                    <select
                      className="select"
                      value={installModal.data.status}
                      onChange={(e) =>
                        setInstallModal({
                          ...installModal,
                          data: { ...installModal.data, status: e.target.value },
                        })
                      }
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>Scheduled Date</label>
                    <input
                      type="date"
                      className="input"
                      value={installModal.data.scheduled_date || ''}
                      onChange={(e) =>
                        setInstallModal({
                          ...installModal,
                          data: { ...installModal.data, scheduled_date: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>

                <div className="field">
                  <label>Total Amount (LKR)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="input"
                    value={installModal.data.total_amount}
                    onChange={(e) =>
                      setInstallModal({
                        ...installModal,
                        data: { ...installModal.data, total_amount: e.target.value },
                      })
                    }
                  />
                </div>

                <div className="field">
                  <label>Notes</label>
                  <textarea
                    className="textarea"
                    value={installModal.data.notes || ''}
                    onChange={(e) =>
                      setInstallModal({
                        ...installModal,
                        data: { ...installModal.data, notes: e.target.value },
                      })
                    }
                  />
                </div>

                <button type="submit" className="btn btn-primary">
                  {installModal.mode === 'create' ? 'Save Installation' : 'Update Installation'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Create / Edit Announcement Modal */}
        {announceModal && (
          <div className="modal-backdrop" onClick={() => setAnnounceModal(null)}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>
                  {announceModal.mode === 'create'
                    ? 'Create Company Announcement'
                    : 'Edit Announcement'}
                </h3>
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  onClick={() => setAnnounceModal(null)}
                >
                  Close
                </button>
              </div>
              <form onSubmit={saveAnnouncement} className="form-grid">
                <div className="field">
                  <label>Title *</label>
                  <input
                    className="input"
                    required
                    value={announceModal.data.title}
                    onChange={(e) =>
                      setAnnounceModal({
                        ...announceModal,
                        data: { ...announceModal.data, title: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="form-row-2">
                  <div className="field">
                    <label>Priority</label>
                    <select
                      className="select"
                      value={announceModal.data.priority}
                      onChange={(e) =>
                        setAnnounceModal({
                          ...announceModal,
                          data: { ...announceModal.data, priority: e.target.value },
                        })
                      }
                    >
                      <option value="info">Info</option>
                      <option value="promo">Promo / Offer</option>
                      <option value="urgent">Urgent Notice</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Visibility</label>
                    <select
                      className="select"
                      value={announceModal.data.is_active ? '1' : '0'}
                      onChange={(e) =>
                        setAnnounceModal({
                          ...announceModal,
                          data: {
                            ...announceModal.data,
                            is_active: e.target.value === '1',
                          },
                        })
                      }
                    >
                      <option value="1">Active (Visible to Customers)</option>
                      <option value="0">Hidden</option>
                    </select>
                  </div>
                </div>
                <div className="field">
                  <label>Announcement Message *</label>
                  <textarea
                    className="textarea"
                    required
                    value={announceModal.data.message}
                    onChange={(e) =>
                      setAnnounceModal({
                        ...announceModal,
                        data: { ...announceModal.data, message: e.target.value },
                      })
                    }
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  {announceModal.mode === 'create' ? 'Publish Announcement' : 'Update Announcement'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Create / Edit Package Modal */}
        {packageModal && (
          <div className="modal-backdrop" onClick={() => setPackageModal(null)}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>
                  {packageModal.mode === 'create' ? 'Add CCTV Package' : 'Edit CCTV Package'}
                </h3>
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  onClick={() => setPackageModal(null)}
                >
                  Close
                </button>
              </div>
              <form onSubmit={savePackage} className="form-grid">
                <div className="form-row-2">
                  <div className="field">
                    <label>Package Name *</label>
                    <input
                      className="input"
                      required
                      value={packageModal.data.name}
                      onChange={(e) =>
                        setPackageModal({
                          ...packageModal,
                          data: { ...packageModal.data, name: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Category</label>
                    <input
                      className="input"
                      value={packageModal.data.category}
                      onChange={(e) =>
                        setPackageModal({
                          ...packageModal,
                          data: { ...packageModal.data, category: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
                <div className="form-row-2">
                  <div className="field">
                    <label>Cameras Count</label>
                    <input
                      type="number"
                      min="1"
                      className="input"
                      value={packageModal.data.cameras_count}
                      onChange={(e) =>
                        setPackageModal({
                          ...packageModal,
                          data: { ...packageModal.data, cameras_count: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Price (LKR) *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      className="input"
                      value={packageModal.data.price}
                      onChange={(e) =>
                        setPackageModal({
                          ...packageModal,
                          data: { ...packageModal.data, price: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
                <div className="form-row-2">
                  <div className="field">
                    <label>Resolution</label>
                    <input
                      className="input"
                      value={packageModal.data.resolution}
                      onChange={(e) =>
                        setPackageModal({
                          ...packageModal,
                          data: { ...packageModal.data, resolution: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Storage</label>
                    <input
                      className="input"
                      value={packageModal.data.storage}
                      onChange={(e) =>
                        setPackageModal({
                          ...packageModal,
                          data: { ...packageModal.data, storage: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
                <div className="form-row-2">
                  <div className="field">
                    <label>Warranty (Months)</label>
                    <input
                      type="number"
                      className="input"
                      value={packageModal.data.warranty_months}
                      onChange={(e) =>
                        setPackageModal({
                          ...packageModal,
                          data: { ...packageModal.data, warranty_months: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Status</label>
                    <select
                      className="select"
                      value={packageModal.data.is_active ? '1' : '0'}
                      onChange={(e) =>
                        setPackageModal({
                          ...packageModal,
                          data: { ...packageModal.data, is_active: e.target.value === '1' },
                        })
                      }
                    >
                      <option value="1">Active</option>
                      <option value="0">Hidden</option>
                    </select>
                  </div>
                </div>
                <div className="field">
                  <label>Package Photo (Admin Upload)</label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="input"
                    onChange={handlePackagePhotoUpload}
                    disabled={uploadingPhoto}
                  />
                  {uploadingPhoto && (
                    <span style={{ fontSize: '0.82rem', color: '#0284c7' }}>
                      Uploading photo...
                    </span>
                  )}
                  {packageModal.data.image_url && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        marginTop: 8,
                      }}
                    >
                      <img
                        src={packageModal.data.image_url}
                        alt="Package preview"
                        style={{
                          width: 96,
                          height: 72,
                          objectFit: 'cover',
                          borderRadius: 8,
                          border: '1px solid #cbd5e1',
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        onClick={() =>
                          setPackageModal({
                            ...packageModal,
                            data: { ...packageModal.data, image_url: '' },
                          })
                        }
                      >
                        Remove Photo
                      </button>
                    </div>
                  )}
                </div>
                <div className="field">
                  <label>Description</label>
                  <textarea
                    className="textarea"
                    value={packageModal.data.description || ''}
                    onChange={(e) =>
                      setPackageModal({
                        ...packageModal,
                        data: { ...packageModal.data, description: e.target.value },
                      })
                    }
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={uploadingPhoto}>
                  {packageModal.mode === 'create' ? 'Save Package' : 'Update Package'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Product Create / Edit Modal (Admin Photo Upload) */}
        {productModal && (
          <div className="modal-backdrop" onClick={() => setProductModal(null)}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>
                  {productModal.mode === 'create' ? 'Add CCTV Product' : 'Edit CCTV Product'}
                </h3>
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  onClick={() => setProductModal(null)}
                >
                  Close
                </button>
              </div>
              <form onSubmit={saveProduct} className="form-grid">
                <div className="form-row-2">
                  <div className="field">
                    <label>Product Name *</label>
                    <input
                      className="input"
                      required
                      value={productModal.data.name}
                      onChange={(e) =>
                        setProductModal({
                          ...productModal,
                          data: { ...productModal.data, name: e.target.value },
                        })
                      }
                      placeholder="e.g., 4MP ColorVu Bullet IP Camera"
                    />
                  </div>
                  <div className="field">
                    <label>Category</label>
                    <input
                      className="input"
                      value={productModal.data.category}
                      onChange={(e) =>
                        setProductModal({
                          ...productModal,
                          data: { ...productModal.data, category: e.target.value },
                        })
                      }
                      placeholder="IP Camera / HD Camera / NVR"
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="field">
                    <label>Brand</label>
                    <input
                      className="input"
                      value={productModal.data.brand || ''}
                      onChange={(e) =>
                        setProductModal({
                          ...productModal,
                          data: { ...productModal.data, brand: e.target.value },
                        })
                      }
                      placeholder="Hikvision / Dahua / EZVIZ"
                    />
                  </div>
                  <div className="field">
                    <label>Model Number</label>
                    <input
                      className="input"
                      value={productModal.data.model_number || ''}
                      onChange={(e) =>
                        setProductModal({
                          ...productModal,
                          data: { ...productModal.data, model_number: e.target.value },
                        })
                      }
                      placeholder="DS-2CD1047G2-LU"
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="field">
                    <label>Price (LKR)</label>
                    <input
                      type="number"
                      min="0"
                      className="input"
                      value={productModal.data.price}
                      onChange={(e) =>
                        setProductModal({
                          ...productModal,
                          data: { ...productModal.data, price: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Warranty (Months)</label>
                    <input
                      type="number"
                      min="0"
                      className="input"
                      value={productModal.data.warranty_months}
                      onChange={(e) =>
                        setProductModal({
                          ...productModal,
                          data: { ...productModal.data, warranty_months: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>

                <div className="field">
                  <label>Product Photo (Admin Upload)</label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="input"
                    onChange={handlePhotoUpload}
                    disabled={uploadingPhoto}
                  />
                  {uploadingPhoto && (
                    <span style={{ fontSize: '0.82rem', color: '#0284c7' }}>
                      Uploading photo...
                    </span>
                  )}
                  {productModal.data.image_url && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        marginTop: 8,
                      }}
                    >
                      <img
                        src={productModal.data.image_url}
                        alt="Preview"
                        style={{
                          width: 96,
                          height: 72,
                          objectFit: 'cover',
                          borderRadius: 8,
                          border: '1px solid #cbd5e1',
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        onClick={() =>
                          setProductModal({
                            ...productModal,
                            data: { ...productModal.data, image_url: '' },
                          })
                        }
                      >
                        Remove Photo
                      </button>
                    </div>
                  )}
                </div>

                <div className="field">
                  <label>Key Specifications</label>
                  <input
                    className="input"
                    value={productModal.data.specs || ''}
                    onChange={(e) =>
                      setProductModal({
                        ...productModal,
                        data: { ...productModal.data, specs: e.target.value },
                      })
                    }
                    placeholder="e.g., 4MP 2K | Color Night Vision | IP67 | PoE"
                  />
                </div>

                <div className="field">
                  <label>Description</label>
                  <textarea
                    className="textarea"
                    value={productModal.data.description || ''}
                    onChange={(e) =>
                      setProductModal({
                        ...productModal,
                        data: { ...productModal.data, description: e.target.value },
                      })
                    }
                  />
                </div>

                <div className="field">
                  <label>Status</label>
                  <select
                    className="select"
                    value={productModal.data.is_active ? '1' : '0'}
                    onChange={(e) =>
                      setProductModal({
                        ...productModal,
                        data: { ...productModal.data, is_active: e.target.value === '1' },
                      })
                    }
                  >
                    <option value="1">Active (Visible on Homepage)</option>
                    <option value="0">Hidden</option>
                  </select>
                </div>

                <button type="submit" className="btn btn-primary" disabled={uploadingPhoto}>
                  {productModal.mode === 'create' ? 'Save Product' : 'Update Product'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Slideshow Create / Edit Modal (Admin Photo Upload) */}
        {slideModal && (
          <div className="modal-backdrop" onClick={() => setSlideModal(null)}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>
                  {slideModal.mode === 'create' ? 'Add Slideshow Image' : 'Edit Slideshow Image'}
                </h3>
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  onClick={() => setSlideModal(null)}
                >
                  Close
                </button>
              </div>
              <form onSubmit={saveSlide} className="form-grid">
                <div className="field">
                  <label>Slide Photo *</label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="input"
                    onChange={handleSlidePhotoUpload}
                    disabled={uploadingPhoto}
                  />
                  {uploadingPhoto && (
                    <span style={{ fontSize: '0.82rem', color: '#0284c7' }}>
                      Uploading photo...
                    </span>
                  )}
                  {slideModal.data.image_url && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        marginTop: 8,
                      }}
                    >
                      <img
                        src={slideModal.data.image_url}
                        alt="Slide preview"
                        style={{
                          width: 120,
                          height: 76,
                          objectFit: 'cover',
                          borderRadius: 8,
                          border: '1px solid #cbd5e1',
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        onClick={() =>
                          setSlideModal({
                            ...slideModal,
                            data: { ...slideModal.data, image_url: '' },
                          })
                        }
                      >
                        Remove Photo
                      </button>
                    </div>
                  )}
                </div>

                <div className="form-row-2">
                  <div className="field">
                    <label>Title *</label>
                    <input
                      className="input"
                      required
                      value={slideModal.data.title}
                      onChange={(e) =>
                        setSlideModal({
                          ...slideModal,
                          data: { ...slideModal.data, title: e.target.value },
                        })
                      }
                      placeholder="e.g., 4MP ColorVu Night Vision"
                    />
                  </div>
                  <div className="field">
                    <label>Badge</label>
                    <input
                      className="input"
                      value={slideModal.data.badge || ''}
                      onChange={(e) =>
                        setSlideModal({
                          ...slideModal,
                          data: { ...slideModal.data, badge: e.target.value },
                        })
                      }
                      placeholder="Featured / Promo / New"
                    />
                  </div>
                </div>

                <div className="field">
                  <label>Subtitle</label>
                  <input
                    className="input"
                    value={slideModal.data.subtitle || ''}
                    onChange={(e) =>
                      setSlideModal({
                        ...slideModal,
                        data: { ...slideModal.data, subtitle: e.target.value },
                      })
                    }
                    placeholder="Short caption shown below the slide title"
                  />
                </div>

                <div className="form-row-2">
                  <div className="field">
                    <label>Display Order</label>
                    <input
                      type="number"
                      min="0"
                      className="input"
                      value={slideModal.data.sort_order}
                      onChange={(e) =>
                        setSlideModal({
                          ...slideModal,
                          data: { ...slideModal.data, sort_order: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Status</label>
                    <select
                      className="select"
                      value={slideModal.data.is_active ? '1' : '0'}
                      onChange={(e) =>
                        setSlideModal({
                          ...slideModal,
                          data: { ...slideModal.data, is_active: e.target.value === '1' },
                        })
                      }
                    >
                      <option value="1">Active (Visible on Homepage)</option>
                      <option value="0">Hidden</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" disabled={uploadingPhoto}>
                  {slideModal.mode === 'create' ? 'Save Slide' : 'Update Slide'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Inquiry Reply / Update Modal */}
        {inquiryModal && (
          <div className="modal-backdrop" onClick={() => setInquiryModal(null)}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Update Inquiry #{inquiryModal.id}</h3>
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  onClick={() => setInquiryModal(null)}
                >
                  Close
                </button>
              </div>
              <p style={{ marginBottom: 12, fontSize: '0.9rem', color: '#475569' }}>
                <strong>{inquiryModal.name}</strong> ({inquiryModal.phone}): {inquiryModal.message}
              </p>
              <form onSubmit={saveInquiryUpdate} className="form-grid">
                <div className="field">
                  <label>Status</label>
                  <select
                    className="select"
                    value={inquiryModal.status}
                    onChange={(e) =>
                      setInquiryModal({ ...inquiryModal, status: e.target.value })
                    }
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
                <div className="field">
                  <label>Admin Reply</label>
                  <textarea
                    className="textarea"
                    value={inquiryModal.admin_reply || ''}
                    onChange={(e) =>
                      setInquiryModal({ ...inquiryModal, admin_reply: e.target.value })
                    }
                    placeholder="Write response visible to the customer..."
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  Save Reply &amp; Status
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
