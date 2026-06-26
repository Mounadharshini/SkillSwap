import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/helpers';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: '⚡' },
    { path: '/skills', label: 'Browse Skills', icon: '🔍' },
    { path: '/matches', label: 'Matches', icon: '🤝' },
    { path: '/sessions', label: 'Sessions', icon: '📅' },
    { path: '/chat', label: 'Chat', icon: '💬' },
    { path: '/leaderboard', label: 'Leaderboard', icon: '🏆' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname.startsWith(path);

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/dashboard" className="navbar-brand">
          <span className="brand-icon">⚡</span>
          <span className="brand-text">Skill<span>Swap</span></span>
        </Link>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`nav-link ${isActive(link.path) ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              <span className="nav-icon">{link.icon}</span>
              {link.label}
            </Link>
          ))}
        </div>

        <div className="navbar-right">
          <Link to="/profile" className="nav-avatar-btn">
            <div className="avatar" style={{ width: 36, height: 36, fontSize: 13 }}>
              {getInitials(user?.name)}
            </div>
            <span className="nav-username">{user?.name?.split(' ')[0]}</span>
          </Link>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
            Sign out
          </button>
          <button
            className="hamburger"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
