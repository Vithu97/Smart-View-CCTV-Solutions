import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, UserPlus, User } from 'lucide-react';
import { apiRequest, COMPANY_DETAILS } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function CustomerAuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login'
          ? { email: form.email, password: form.password, role: 'customer' }
          : form;
      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      login(data.token, data.user);
      navigate('/customer');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCustomer = () => {
    setMode('login');
    setForm((prev) => ({
      ...prev,
      email: 'customer@smartview.lk',
      password: 'Customer@123',
    }));
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div
            className="brand-icon"
            style={{ margin: '0 auto', width: 48, height: 48, borderRadius: 12 }}
          >
            <User size={24} />
          </div>
          <h1>Customer Portal</h1>
          <p>{COMPANY_DETAILS.name} — Track CCTV installations &amp; support</p>
        </div>

        <div className="tabs" style={{ marginTop: 0, justifyContent: 'center' }}>
          <button
            type="button"
            className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            <LogIn size={15} /> Sign In
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            <UserPlus size={15} /> Register
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-grid">
          {mode === 'register' && (
            <>
              <div className="field">
                <label>Full Name *</label>
                <input
                  className="input"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter your name"
                />
              </div>
              <div className="field">
                <label>Phone Number</label>
                <input
                  className="input"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="07X XXX XXXX"
                />
              </div>
              <div className="field">
                <label>Address</label>
                <input
                  className="input"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Chavakachcheri"
                />
              </div>
            </>
          )}

          <div className="field">
            <label>Email Address *</label>
            <input
              type="email"
              className="input"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="customer@smartview.lk"
            />
          </div>

          <div className="field">
            <label>Password *</label>
            <input
              type="password"
              className="input"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Enter password"
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In to Customer Dashboard'
              : 'Create Customer Account'}
          </button>
        </form>

        <div className="demo-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <div>
              <strong>Demo Customer:</strong>
              <div>customer@smartview.lk / Customer@123</div>
            </div>
            <button type="button" className="btn btn-sm btn-outline" onClick={fillDemoCustomer}>
              Auto-Fill
            </button>
          </div>
        </div>

        <p style={{ textAlign: 'center', fontSize: '0.84rem', color: '#64748b', marginTop: 16 }}>
          Are you an administrator?{' '}
          <Link to="/admin/login" style={{ color: '#0284c7', fontWeight: 600 }}>
            Go to Admin Login
          </Link>
        </p>
      </div>
    </div>
  );
}
