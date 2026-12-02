import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, ShieldCheck } from 'lucide-react';
import { COMPANY_DETAILS } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
          <Link to="/" className="brand">
            <div className="brand-icon" style={{ overflow: 'hidden', background: '#ffffff' }}>
              <img
                src={`${import.meta.env.BASE_URL}logo.jpg`}
                alt={COMPANY_DETAILS.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <div>
              <div className="brand-title">{COMPANY_DETAILS.name}</div>
              <div className="brand-sub">CCTV Installation &amp; Security Systems</div>
            </div>
          </Link>

          <nav className="nav-links">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>

            {user?.role === 'admin' ? (
              <NavLink
                to="/admin"
                className={({ isActive }) => `nav-link nav-cta ${isActive ? 'active' : ''}`}
              >
                <ShieldCheck size={16} /> Admin Dashboard
              </NavLink>
            ) : (
              <NavLink
                to="/admin/login"
                className={({ isActive }) => `nav-link nav-cta ${isActive ? 'active' : ''}`}
              >
                <ShieldCheck size={16} /> Admin Login
              </NavLink>
            )}

            {user && (
              <button type="button" onClick={handleLogout} className="btn btn-sm btn-outline-light">
                <LogOut size={15} /> Logout
              </button>
            )}
          </nav>
        </div>
      </header>
  );
}
