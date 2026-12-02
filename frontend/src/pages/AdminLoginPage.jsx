import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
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
              margin: '0 auto 10px',
              width: 76,
              height: 76,
              borderRadius: 16,
              background: '#ffffff',
              overflow: 'hidden',
              border: '1px solid #e2e8f0',
            }}
          >
            <img
              src={`${import.meta.env.BASE_URL}logo.jpg`}
              alt={COMPANY_DETAILS.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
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
      </div>
    </div>
  );
}
