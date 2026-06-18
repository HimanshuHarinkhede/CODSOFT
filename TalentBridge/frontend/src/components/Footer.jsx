import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Github, Linkedin, Twitter } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="main-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" className="navbar-logo">
            <div className="logo-icon">
              <Briefcase size={20} />
            </div>
            <span>TalentBridge</span>
          </Link>
          <p className="footer-tagline">
            Connecting talented professionals with outstanding companies worldwide. Find your next milestone.
          </p>
          <div className="social-links">
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="social-icon">
              <Linkedin size={18} />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="social-icon">
              <Twitter size={18} />
            </a>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="social-icon">
              <Github size={18} />
            </a>
          </div>
        </div>

        <div className="footer-links-group">
          <h4>For Candidates</h4>
          <ul>
            <li><Link to="/jobs">Browse Jobs</Link></li>
            <li><Link to="/candidate-dashboard">Dashboard</Link></li>
            <li><Link to="/candidate-dashboard?tab=profile">Profile Settings</Link></li>
          </ul>
        </div>

        <div className="footer-links-group">
          <h4>For Employers</h4>
          <ul>
            <li><Link to="/employer-dashboard">Post a Job</Link></li>
            <li><Link to="/employer-dashboard">Employer Dashboard</Link></li>
            <li><Link to="/employer-dashboard?tab=profile">Company Details</Link></li>
          </ul>
        </div>

        <div className="footer-links-group">
          <h4>Resources</h4>
          <ul>
            <li><a href="#help">Help Center</a></li>
            <li><a href="#privacy">Privacy Policy</a></li>
            <li><a href="#terms">Terms of Service</a></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container bottom-flex">
          <p>&copy; {new Date().getFullYear()} TalentBridge. All rights reserved.</p>
          <p>Built with React, Node.js & MongoDB.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
