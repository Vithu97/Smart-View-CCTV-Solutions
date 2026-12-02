import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import { apiRequest, COMPANY_DETAILS } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, role: 'admin' }),
      });
      login(data.token, data.user);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDefaultAdmin = () => {
    setEmail('smartviewcctvsolution07@gmail.com');
    setPassword('Admin@123');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div
            className="brand-icon"
            style={{
              margin: '0 auto',
              width: 52,
              height: 52,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #0b132b, #0284c7)',
            }}
          >
            <ShieldCheck size={26} />
          </div>
          <h1>Admin Login</h1>
          <p>{COMPANY_DETAILS.name} — Management Control Center</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field">
            <label>Admin Email</label>
            <input
              type="email"
              className="input"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="smartviewcctvsolution07@gmail.com"
            />
          </div>

          <div className="field">
            <label>Password</label>
            <input
              type="password"
              className="input"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
            />
          </div>

          <button type="submit" className="btn btn-dark" disabled={loading}>
            <Lock size={16} /> {loading ? 'Signing in...' : 'Sign In to Admin Dashboard'}
          </button>
        </form>

        <div className="demo-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <div>
              <strong>Default Admin Login:</strong>
              <div>smartviewcctvsolution07@gmail.com</div>
              <div>Password: Admin@123</div>
            </div>
            <button type="button" className="btn btn-sm btn-outline" onClick={fillDefaultAdmin}>
              Auto-Fill
            </button>
          </div>
        </div>

        <p style={{ textAlign: 'center', fontSize: '0.84rem', color: '#64748b', marginTop: 16 }}>
          Customer?{' '}
          <Link to="/customer/login" style={{ color: '#0284c7', fontWeight: 600 }}>
            Sign in to Customer Dashboard
          </Link>
        </p>
      </div>
    </div>
  );
}
