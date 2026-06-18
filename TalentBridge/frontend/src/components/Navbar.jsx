import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Briefcase, Menu, X, LogOut, User as UserIcon, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/');
  };

  return (
    <header className="navbar-header">
      <div className="container navbar-container">
        <Link to="/" className="navbar-logo" onClick={() => setIsOpen(false)}>
          <div className="logo-icon">
            <Briefcase size={24} />
          </div>
          <span>TalentBridge</span>
        </Link>

        {/* Mobile menu toggle */}
        <button className="mobile-nav-toggle" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Navigation links */}
        <nav className={`navbar-nav ${isOpen ? 'active' : ''}`}>
          <Link to="/jobs" className="nav-link" onClick={() => setIsOpen(false)}>
            Browse Jobs
          </Link>

          {user ? (
            <>
              {user.role === 'employer' ? (
                <Link to="/employer-dashboard" className="nav-link" onClick={() => setIsOpen(false)}>
                  <LayoutDashboard size={18} className="inline-icon" /> Employer Dashboard
                </Link>
              ) : (
                <Link to="/candidate-dashboard" className="nav-link" onClick={() => setIsOpen(false)}>
                  <LayoutDashboard size={18} className="inline-icon" /> Candidate Dashboard
                </Link>
              )}
              
              <div className="nav-user-info">
                <UserIcon size={18} className="inline-icon" />
                <span className="user-name-span">{user.name}</span>
              </div>
              
              <button onClick={handleLogout} className="btn btn-secondary btn-sm btn-logout">
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="nav-link" onClick={() => setIsOpen(false)}>
                Login
              </Link>
              <Link to="/signup" className="btn btn-primary btn-sm" onClick={() => setIsOpen(false)}>
                Sign Up
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
