import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { MapPin, Briefcase, DollarSign, Calendar, Globe, Building, ArrowLeft, Send } from 'lucide-react';

const JobDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hasApplied, setHasApplied] = useState(false);

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        const jobData = await api.get(`/api/jobs/${id}`);
        setJob(jobData);

        // Check if current user is candidate and has already applied
        if (user && user.role === 'candidate') {
          const myApps = await api.get('/api/applications/my/applications');
          const applied = myApps.some((app) => app.job && app.job._id === id);
          setHasApplied(applied);
        }
      } catch (err) {
        setError(err.message || 'Job not found');
      } finally {
        setLoading(false);
      }
    };

    fetchJobDetails();
  }, [id, user]);

  const handleDeleteJob = async () => {
    if (window.confirm('Are you sure you want to delete this job listing? This action cannot be undone.')) {
      try {
        await api.delete(`/api/jobs/${id}`);
        alert('Job listing deleted successfully.');
        navigate('/employer-dashboard');
      } catch (err) {
        alert(err.message || 'Failed to delete job listing');
      }
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (loading) {
    return (
      <div className="container loading-container mt-4">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="container mt-4 text-center">
        <div className="card text-danger">
          <h3>Error Loading Job</h3>
          <p>{error || 'Job details are unavailable.'}</p>
          <Link to="/jobs" className="btn btn-secondary mt-4">
            <ArrowLeft size={16} /> Back to Browse
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = user && user.role === 'employer' && job.employer && job.employer._id === user._id;

  return (
    <div className="container job-details-page mt-4 mb-4">
      <div className="back-link-wrapper">
        <Link to="/jobs" className="back-link">
          <ArrowLeft size={16} /> Back to Browse
        </Link>
      </div>

      <div className="detail-header card">
        <div className="header-main-info">
          <span className="badge badge-primary mb-4">{job.category}</span>
          <h1>{job.title}</h1>
          <div className="company-and-loc">
            <span className="company-span"><Building size={16} className="inline-icon" /> {job.company}</span>
            <span className="location-span"><MapPin size={16} className="inline-icon" /> {job.location}</span>
          </div>
        </div>

        <div className="header-actions">
          {user ? (
            isOwner ? (
              <div className="owner-buttons">
                <Link to={`/employer-dashboard?edit=${job._id}`} className="btn btn-secondary btn-sm">
                  Edit Job
                </Link>
                <button onClick={handleDeleteJob} className="btn btn-danger btn-sm">
                  Delete Job
                </button>
              </div>
            ) : user.role === 'candidate' ? (
              hasApplied ? (
                <button className="btn btn-secondary" disabled>
                  Applied
                </button>
              ) : (
                <Link to={`/jobs/${job._id}/apply`} className="btn btn-primary">
                  <Send size={16} /> Apply for Job
                </Link>
              )
            ) : null
          ) : (
            <Link to={`/login?redirect=/jobs/${job._id}`} className="btn btn-primary">
              Login to Apply
            </Link>
          )}
        </div>
      </div>

      <div className="detail-body-layout">
        {/* Main Details */}
        <main className="detail-main-content">
          <section className="section-block card">
            <h2>Job Description</h2>
            <p className="pre-line-text">{job.description}</p>
          </section>

          {job.requirements && job.requirements.length > 0 && (
            <section className="section-block card">
              <h2>Key Requirements</h2>
              <ul className="requirements-list">
                {job.requirements.map((req, index) => (
                  <li key={index}>{req}</li>
                ))}
              </ul>
            </section>
          )}

          {job.employer && (job.employer.companyDescription || job.employer.companyWebsite) && (
            <section className="section-block card">
              <h2>About {job.company}</h2>
              {job.employer.companyDescription && (
                <p className="company-desc">{job.employer.companyDescription}</p>
              )}
              {job.employer.companyWebsite && (
                <div className="company-website mt-4">
                  <Globe size={16} className="inline-icon" />
                  <a href={job.employer.companyWebsite.startsWith('http') ? job.employer.companyWebsite : `http://${job.employer.companyWebsite}`} target="_blank" rel="noreferrer">
                    Visit Website
                  </a>
                </div>
              )}
            </section>
          )}
        </main>

        {/* Sidebar Info */}
        <aside className="detail-sidebar-info card">
          <h3>Job Overview</h3>
          <div className="sidebar-info-list">
            <div className="info-item">
              <Briefcase size={20} className="info-icon" />
              <div>
                <span className="info-label">Employment Type</span>
                <span className="info-value">{job.type}</span>
              </div>
            </div>

            {job.salary && (
              <div className="info-item">
                <DollarSign size={20} className="info-icon" />
                <div>
                  <span className="info-label">Offered Salary</span>
                  <span className="info-value">{job.salary}</span>
                </div>
              </div>
            )}

            {job.experienceLevel && (
              <div className="info-item">
                <Building size={20} className="info-icon" />
                <div>
                  <span className="info-label">Experience Level</span>
                  <span className="info-value">{job.experienceLevel}</span>
                </div>
              </div>
            )}

            <div className="info-item">
              <Calendar size={20} className="info-icon" />
              <div>
                <span className="info-label">Date Posted</span>
                <span className="info-value">{formatDate(job.createdAt)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default JobDetail;
