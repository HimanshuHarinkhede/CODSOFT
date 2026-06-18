import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, Building, Globe, FileText, AlertCircle } from 'lucide-react';

const Signup = () => {
  const { register, error, setError } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('candidate'); // 'candidate' or 'employer'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Employer specific states
  const [companyName, setCompanyName] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [companyDescription, setCompanyDescription] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setError(null);

    // General Validation
    if (!name || !email || !password || !confirmPassword) {
      setLocalError('Please fill in all general fields');
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }

    // Role-specific validation
    if (role === 'employer' && !companyName) {
      setLocalError('Company Name is required for employers');
      return;
    }

    setSubmitting(true);
    try {
      const userData = {
        name,
        email,
        password,
        role,
      };

      if (role === 'employer') {
        userData.companyName = companyName;
        userData.companyWebsite = companyWebsite;
        userData.companyDescription = companyDescription;
      }

      const registeredUser = await register(userData);
      const dest = registeredUser.role === 'employer' ? '/employer-dashboard' : '/candidate-dashboard';
      navigate(dest, { replace: true });
    } catch (err) {
      console.error('Registration failed:', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page-container container">
      <div className="auth-card card">
        <div className="auth-header">
          <h2>Create Your Account</h2>
          <p>Get started with TalentBridge today</p>
        </div>

        {/* Role Selector Tabs */}
        <div className="role-selector-tabs">
          <button
            type="button"
            className={`role-tab-btn ${role === 'candidate' ? 'active' : ''}`}
            onClick={() => { setRole('candidate'); setLocalError(''); }}
          >
            Job Seeker
          </button>
          <button
            type="button"
            className={`role-tab-btn ${role === 'employer' ? 'active' : ''}`}
            onClick={() => { setRole('employer'); setLocalError(''); }}
          >
            Employer
          </button>
        </div>

        {(localError || error) && (
          <div className="alert alert-error">
            <AlertCircle size={18} />
            <span>{localError || error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="name">{role === 'employer' ? 'Contact Person Name' : 'Full Name'}</label>
            <div className="input-with-icon">
              <User size={18} className="icon" />
              <input
                id="name"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-with-icon">
              <Mail size={18} className="icon" />
              <input
                id="email"
                type="email"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Employer Fields */}
          {role === 'employer' && (
            <div className="employer-extra-fields">
              <div className="form-group">
                <label htmlFor="companyName">Company Name</label>
                <div className="input-with-icon">
                  <Building size={18} className="icon" />
                  <input
                    id="companyName"
                    type="text"
                    placeholder="Acme Inc."
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="companyWebsite">Company Website</label>
                <div className="input-with-icon">
                  <Globe size={18} className="icon" />
                  <input
                    id="companyWebsite"
                    type="text"
                    placeholder="https://acme.com"
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="companyDescription">Company Description</label>
                <div className="input-with-icon">
                  <FileText size={18} className="icon" style={{ alignSelf: 'flex-start', marginTop: '10px' }} />
                  <textarea
                    id="companyDescription"
                    placeholder="Tell candidates about your company..."
                    value={companyDescription}
                    onChange={(e) => setCompanyDescription(e.target.value)}
                    rows={3}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-with-icon">
              <Lock size={18} className="icon" />
              <input
                id="password"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <div className="input-with-icon">
              <Lock size={18} className="icon" />
              <input
                id="confirmPassword"
                type="password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
            {submitting ? 'Registering...' : 'Sign Up'}
          </button>
        </form>

        <div className="auth-footer text-center mt-4">
          <p>
            Already have an account? <Link to="/login" className="text-link">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
