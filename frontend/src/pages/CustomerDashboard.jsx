import { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  Camera,
  Eye,
  MessageSquarePlus,
  Phone,
  Plus,
  Send,
  Shield,
  Wrench,
} from 'lucide-react';
import { apiRequest, COMPANY_DETAILS } from '../api/client';
import { useAuth } from '../context/AuthContext';

function statusBadgeClass(status) {
  switch (status) {
    case 'Completed':
    case 'Resolved':
      return 'badge-completed';
    case 'In Progress':
      return 'badge-progress';
    case 'Site Survey':
    case 'Contacted':
      return 'badge-survey';
    case 'Maintenance':
      return 'badge-maintenance';
    default:
      return 'badge-pending';
  }
}

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [installations, setInstallations] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [packages, setPackages] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('installations');
  const [selectedInstall, setSelectedInstall] = useState(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });

  const [requestForm, setRequestForm] = useState({
    package_id: '',
    site_address: user?.address || '',
    customer_phone: user?.phone || '',
    camera_count: 4,
    system_type: 'IP PoE / NVR',
    scheduled_date: '',
    notes: '',
  });

  const [inquiryForm, setInquiryForm] = useState({
    subject: '',
    phone: user?.phone || '',
    message: '',
  });

  const loadData = useCallback(async () => {
    try {
      const [inst, anns, pkgs, inqs] = await Promise.all([
        apiRequest('/customer/installations'),
        apiRequest('/public/announcements'),
        apiRequest('/public/packages'),
        apiRequest('/customer/inquiries'),
      ]);
      setInstallations(inst);
      setAnnouncements(anns);
      setPackages(pkgs);
      setInquiries(inqs);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePackageChange = (pkgId) => {
    const found = packages.find((p) => String(p.id) === String(pkgId));
    setRequestForm((prev) => ({
      ...prev,
      package_id: pkgId,
      camera_count: found ? found.cameras_count : prev.camera_count,
    }));
  };

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    setNotice({ type: '', text: '' });
    try {
      await apiRequest('/customer/installations', {
        method: 'POST',
        body: JSON.stringify(requestForm),
      });
      setShowRequestModal(false);
      setRequestForm({
        package_id: '',
        site_address: user?.address || '',
        customer_phone: user?.phone || '',
        camera_count: 4,
        system_type: 'IP PoE / NVR',
        scheduled_date: '',
        notes: '',
      });
      setNotice({ type: 'success', text: 'New CCTV installation request submitted!' });
      loadData();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setNotice({ type: '', text: '' });
    try {
      await apiRequest('/customer/inquiries', {
        method: 'POST',
        body: JSON.stringify(inquiryForm),
      });
      setInquiryForm({ subject: '', phone: user?.phone || '', message: '' });
      setNotice({ type: 'success', text: 'Support inquiry sent to SmartView Cctv Solution.' });
      loadData();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const completedCount = installations.filter((i) => i.status === 'Completed').length;
  const activeCount = installations.filter((i) => i.status !== 'Completed').length;

  return (
    <div className="dashboard-wrap">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Customer Dashboard</h1>
            <p>
              Welcome, <strong>{user?.name}</strong> ({user?.email}) &bull; {COMPANY_DETAILS.name},{' '}
              {COMPANY_DETAILS.address}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowRequestModal(true)}
            >
              <Plus size={16} /> New CCTV Request
            </button>
          </div>
        </div>

        {notice.text && (
          <div className={`alert ${notice.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            {notice.text}
          </div>
        )}

        {/* Stats */}
        <div className="grid-4" style={{ marginBottom: 22 }}>
          <div className="stat-card">
            <div className="stat-label">My Installations</div>
            <div className="stat-value">{installations.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Active / Scheduled</div>
            <div className="stat-value">{activeCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Completed Systems</div>
            <div className="stat-value">{completedCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Company Announcements</div>
            <div className="stat-value">{announcements.length}</div>
          </div>
        </div>

        {/* Announcements */}
        {announcements.length > 0 && (
          <div className="card" style={{ marginBottom: 22 }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bell size={18} color="#0284c7" /> Latest Announcements from {COMPANY_DETAILS.name}
            </h2>
            <div className="announcement-list">
              {announcements.map((item) => (
                <div key={item.id} className={`announcement-item priority-${item.priority}`}>
                  <div>
                    <div className="announcement-title">
                      <span>{item.title}</span>
                      <span className={`badge badge-${item.priority}`}>{item.priority.toUpperCase()}</span>
                    </div>
                    <p className="announcement-msg">{item.message}</p>
                  </div>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${activeTab === 'installations' ? 'active' : ''}`}
            onClick={() => setActiveTab('installations')}
          >
            <Camera size={16} /> My Installations ({installations.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'inquiries' ? 'active' : ''}`}
            onClick={() => setActiveTab('inquiries')}
          >
            <Wrench size={16} /> Support &amp; Inquiries ({inquiries.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'company' ? 'active' : ''}`}
            onClick={() => setActiveTab('company')}
          >
            <Shield size={16} /> Company Support Contact
          </button>
        </div>

        {loading ? (
          <div className="card">Loading your dashboard...</div>
        ) : activeTab === 'installations' ? (
          <div className="card">
            <div className="toolbar">
              <h2 style={{ fontSize: '1.12rem', fontWeight: 800 }}>My CCTV Installations</h2>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => setShowRequestModal(true)}
              >
                <Plus size={15} /> Book Installation
              </button>
            </div>

            {installations.length === 0 ? (
              <p style={{ color: '#64748b' }}>
                No CCTV installation records found yet. Click &ldquo;New CCTV Request&rdquo; to
                book a site survey.
              </p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Package / System</th>
                      <th>Site Address</th>
                      <th>Cameras</th>
                      <th>Scheduled</th>
                      <th>Amount (LKR)</th>
                      <th>Status</th>
                      <th>View</th>
                    </tr>
                  </thead>
                  <tbody>
                    {installations.map((inst) => (
                      <tr key={inst.id}>
                        <td>#{inst.id}</td>
                        <td>
                          <strong>{inst.package_name || 'Custom CCTV Setup'}</strong>
                          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                            {inst.system_type}
                          </div>
                        </td>
                        <td>{inst.site_address}</td>
                        <td>{inst.camera_count}</td>
                        <td>
                          {inst.scheduled_date
                            ? String(inst.scheduled_date).slice(0, 10)
                            : 'TBD'}
                        </td>
                        <td>{Number(inst.total_amount || 0).toLocaleString()}</td>
                        <td>
                          <span className={`badge ${statusBadgeClass(inst.status)}`}>
                            {inst.status}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline"
                            onClick={() => setSelectedInstall(inst)}
                          >
                            <Eye size={14} /> View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : activeTab === 'inquiries' ? (
          <div className="grid-2">
            <div className="card">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                <MessageSquarePlus size={18} color="#0284c7" /> Send Maintenance / Support Request
              </h2>
              <form onSubmit={handleInquirySubmit} className="form-grid">
                <div className="field">
                  <label>Subject *</label>
                  <input
                    className="input"
                    required
                    value={inquiryForm.subject}
                    onChange={(e) =>
                      setInquiryForm({ ...inquiryForm, subject: e.target.value })
                    }
                    placeholder="e.g., Camera angle adjustment or HDD check"
                  />
                </div>
                <div className="field">
                  <label>Contact Phone</label>
                  <input
                    className="input"
                    value={inquiryForm.phone}
                    onChange={(e) =>
                      setInquiryForm({ ...inquiryForm, phone: e.target.value })
                    }
                    placeholder="07X XXX XXXX"
                  />
                </div>
                <div className="field">
                  <label>Message *</label>
                  <textarea
                    className="textarea"
                    required
                    value={inquiryForm.message}
                    onChange={(e) =>
                      setInquiryForm({ ...inquiryForm, message: e.target.value })
                    }
                    placeholder="Describe how our technicians can assist you..."
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  <Send size={15} /> Submit Inquiry
                </button>
              </form>
            </div>

            <div className="card">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 14 }}>
                Your Inquiry History
              </h2>
              {inquiries.length === 0 ? (
                <p style={{ color: '#64748b' }}>You have not submitted any inquiries yet.</p>
              ) : (
                <div className="announcement-list">
                  {inquiries.map((inq) => (
                    <div key={inq.id} className="announcement-item">
                      <div style={{ width: '100%' }}>
                        <div className="announcement-title" style={{ justifyContent: 'space-between' }}>
                          <span>{inq.subject}</span>
                          <span className={`badge ${statusBadgeClass(inq.status)}`}>
                            {inq.status}
                          </span>
                        </div>
                        <p className="announcement-msg">{inq.message}</p>
                        {inq.admin_reply && (
                          <div
                            style={{
                              marginTop: 10,
                              padding: '10px 12px',
                              borderRadius: 8,
                              background: '#f0f9ff',
                              border: '1px solid #bae6fd',
                              fontSize: '0.86rem',
                            }}
                          >
                            <strong>Admin Reply:</strong> {inq.admin_reply}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="card">
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 14 }}>
              {COMPANY_DETAILS.name} — Direct Contact &amp; Leadership
            </h2>
            <div className="grid-2">
              <div className="info-list">
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">Company</span>
                  <span className="info-value" style={{ color: '#0f172a' }}>
                    {COMPANY_DETAILS.name}
                  </span>
                </div>
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">CEO</span>
                  <span className="info-value" style={{ color: '#0f172a' }}>
                    {COMPANY_DETAILS.ceo}
                  </span>
                </div>
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">General Manager</span>
                  <span className="info-value" style={{ color: '#0f172a' }}>
                    {COMPANY_DETAILS.generalManager}
                  </span>
                </div>
              </div>
              <div className="info-list">
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">Address</span>
                  <span className="info-value" style={{ color: '#0f172a' }}>
                    {COMPANY_DETAILS.address}
                  </span>
                </div>
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">Hotline</span>
                  <span className="info-value" style={{ color: '#0f172a' }}>
                    <Phone size={14} style={{ display: 'inline', marginRight: 5 }} />
                    {COMPANY_DETAILS.phone}
                  </span>
                </div>
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">Gmail</span>
                  <span className="info-value" style={{ color: '#0f172a' }}>
                    {COMPANY_DETAILS.email}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* View Installation Details Modal */}
        {selectedInstall && (
          <div className="modal-backdrop" onClick={() => setSelectedInstall(null)}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Installation #{selectedInstall.id} Details</h3>
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  onClick={() => setSelectedInstall(null)}
                >
                  Close
                </button>
              </div>
              <div className="info-list">
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">Package / Setup</span>
                  <span className="info-value" style={{ color: '#0f172a' }}>
                    {selectedInstall.package_name || 'Custom CCTV Setup'}
                  </span>
                </div>
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">Status</span>
                  <span className={`badge ${statusBadgeClass(selectedInstall.status)}`}>
                    {selectedInstall.status}
                  </span>
                </div>
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">Site Address</span>
                  <span className="info-value" style={{ color: '#0f172a' }}>
                    {selectedInstall.site_address}
                  </span>
                </div>
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">Camera Count &amp; System</span>
                  <span className="info-value" style={{ color: '#0f172a' }}>
                    {selectedInstall.camera_count} Cameras ({selectedInstall.system_type})
                  </span>
                </div>
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">Scheduled Date</span>
                  <span className="info-value" style={{ color: '#0f172a' }}>
                    {selectedInstall.scheduled_date
                      ? String(selectedInstall.scheduled_date).slice(0, 10)
                      : 'To be confirmed'}
                  </span>
                </div>
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">Total Amount</span>
                  <span className="info-value" style={{ color: '#0f172a' }}>
                    LKR {Number(selectedInstall.total_amount || 0).toLocaleString()}
                  </span>
                </div>
                <div className="info-row" style={{ borderColor: '#e2e8f0' }}>
                  <span className="info-label">Technician Notes</span>
                  <span className="info-value" style={{ color: '#0f172a' }}>
                    {selectedInstall.notes || 'No notes yet.'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* New Installation Request Modal */}
        {showRequestModal && (
          <div className="modal-backdrop" onClick={() => setShowRequestModal(false)}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Request New CCTV Installation</h3>
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  onClick={() => setShowRequestModal(false)}
                >
                  Close
                </button>
              </div>
              <form onSubmit={handleRequestSubmit} className="form-grid">
                <div className="field">
                  <label>Select CCTV Package (Optional)</label>
                  <select
                    className="select"
                    value={requestForm.package_id}
                    onChange={(e) => handlePackageChange(e.target.value)}
                  >
                    <option value="">Custom CCTV Configuration</option>
                    {packages.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — LKR {Number(p.price).toLocaleString()}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-row-2">
                  <div className="field">
                    <label>Contact Phone *</label>
                    <input
                      className="input"
                      required
                      value={requestForm.customer_phone}
                      onChange={(e) =>
                        setRequestForm({ ...requestForm, customer_phone: e.target.value })
                      }
                      placeholder="07X XXX XXXX"
                    />
                  </div>
                  <div className="field">
                    <label>Preferred Date</label>
                    <input
                      type="date"
                      className="input"
                      value={requestForm.scheduled_date}
                      onChange={(e) =>
                        setRequestForm({ ...requestForm, scheduled_date: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="field">
                  <label>Installation Site Address *</label>
                  <input
                    className="input"
                    required
                    value={requestForm.site_address}
                    onChange={(e) =>
                      setRequestForm({ ...requestForm, site_address: e.target.value })
                    }
                    placeholder="House/Shop address in Chavakachcheri"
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
                      value={requestForm.camera_count}
                      onChange={(e) =>
                        setRequestForm({ ...requestForm, camera_count: e.target.value })
                      }
                    />
                  </div>
                  <div className="field">
                    <label>System Type</label>
                    <select
                      className="select"
                      value={requestForm.system_type}
                      onChange={(e) =>
                        setRequestForm({ ...requestForm, system_type: e.target.value })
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
                  <label>Notes</label>
                  <textarea
                    className="textarea"
                    value={requestForm.notes}
                    onChange={(e) => setRequestForm({ ...requestForm, notes: e.target.value })}
                    placeholder="Gate, indoor, warehouse, or night vision preferences..."
                  />
                </div>

                <button type="submit" className="btn btn-primary">
                  <Send size={15} /> Submit Installation Request
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
