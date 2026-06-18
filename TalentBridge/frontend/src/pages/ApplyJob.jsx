import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { FileText, Upload, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';

const ApplyJob = () => {
  const { jobId } = useParams();
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Application fields
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [useDefaultResume, setUseDefaultResume] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const data = await api.get(`/api/jobs/${jobId}`);
        setJob(data);
        if (user && user.resume) {
          setUseDefaultResume(true);
        }
      } catch (err) {
        setError(err.message || 'Job not found');
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [jobId, user]);

  const handleFileChange = (e) => {
    setResumeFile(e.target.files[0]);
    if (e.target.files[0]) {
      setUseDefaultResume(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!useDefaultResume && !resumeFile) {
      setError('Please upload a resume or select to use your default resume.');
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('coverLetter', coverLetter);
      
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }

      await api.post(`/api/applications/${jobId}`, formData);
      setSuccess(true);
      
      // Update local UserContext if a new resume was set during this application
      if (resumeFile && user && !user.resume) {
        // Refresh profile to update local state
        const freshProfile = await api.get('/api/auth/profile');
        // Hacky reload or context update
        updateProfile({}); // triggers profile update refresh
      }

      setTimeout(() => {
        navigate('/candidate-dashboard');
      }, 2500);

    } catch (err) {
      setError(err.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="container mt-4"><div className="spinner"></div></div>;
  }

  if (error && !job) {
    return (
      <div className="container mt-4 text-center">
        <div className="card text-danger">
          <h3>Error</h3>
          <p>{error}</p>
          <Link to="/jobs" className="btn btn-secondary mt-4">
            <ArrowLeft size={16} /> Back to Browse
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container apply-page-container mt-4 mb-4">
      <div className="back-link-wrapper">
        <Link to={`/jobs/${jobId}`} className="back-link">
          <ArrowLeft size={16} /> Back to Job Details
        </Link>
      </div>

      <div className="apply-card card">
        {success ? (
          <div className="success-state text-center">
            <CheckCircle2 size={64} className="success-icon mb-4" style={{ color: 'var(--success)' }} />
            <h2>Application Submitted!</h2>
            <p>Your application for <strong>{job?.title}</strong> at <strong>{job?.company}</strong> has been sent.</p>
            <p className="text-muted mt-4">Redirecting you to your dashboard...</p>
          </div>
        ) : (
          <>
            <div className="apply-header">
              <h2>Apply for Job</h2>
              <p className="subtitle">
                Submit your credentials for <strong>{job?.title}</strong> at <strong>{job?.company}</strong>
              </p>
            </div>

            {error && (
              <div className="alert alert-error mb-4">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="apply-form">
              {/* Resume Upload Section */}
              <div className="form-group">
                <label>Resume *</label>

                {user?.resume && (
                  <div className="default-resume-checkbox-container mb-4">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={useDefaultResume}
                        onChange={(e) => {
                          setUseDefaultResume(e.target.checked);
                          if (e.target.checked) setResumeFile(null);
                        }}
                      />
                      <span>Use resume on file: <strong>{user.resumeOriginalName || user.resume}</strong></span>
                    </label>
                  </div>
                )}

                <div className={`file-upload-zone ${!useDefaultResume ? 'active' : 'disabled'}`}>
                  <Upload size={24} className="upload-icon" />
                  <p>Click to select or drag and drop your resume file</p>
                  <p className="file-formats">PDF, DOC, DOCX, or TXT (Max 10MB)</p>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    onChange={handleFileChange}
                    disabled={useDefaultResume}
                    className="file-input-hidden"
                  />
                  {resumeFile && (
                    <div className="selected-file-badge">
                      <FileText size={16} />
                      <span>{resumeFile.name} ({(resumeFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Cover Letter Section */}
              <div className="form-group">
                <label htmlFor="cover-letter">Cover Letter (Optional)</label>
                <textarea
                  id="cover-letter"
                  placeholder="Introduce yourself to the employer and explain why you're a great fit for this role..."
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  rows={6}
                />
              </div>

              <div className="form-actions mt-4">
                <Link to={`/jobs/${jobId}`} className="btn btn-secondary">
                  Cancel
                </Link>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Submitting Application...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default ApplyJob;
