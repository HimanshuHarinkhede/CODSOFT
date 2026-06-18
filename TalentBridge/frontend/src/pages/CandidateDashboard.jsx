import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { FileText, Briefcase, User as UserIcon, Upload, CheckCircle, AlertCircle, Eye } from 'lucide-react';

const CandidateDashboard = () => {
  const { user, updateProfile } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'applications';

  const [applications, setApplications] = useState([]);
  const [loadingApps, setLoadingApps] = useState(true);

  // Profile Form States
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [skills, setSkills] = useState(user?.skills?.join(', ') || '');
  const [education, setEducation] = useState(user?.education || '');
  const [experience, setExperience] = useState(user?.experience || '');
  const [resumeFile, setResumeFile] = useState(null);

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState('');

  // Fetch applications
  useEffect(() => {
    if (activeTab === 'applications') {
      const fetchApplications = async () => {
        setLoadingApps(true);
        try {
          const data = await api.get('/api/applications/my/applications');
          setApplications(data);
        } catch (err) {
          console.error('Failed to fetch applications:', err.message);
        } finally {
          setLoadingApps(false);
        }
      };
      fetchApplications();
    }
  }, [activeTab]);

  // Sync profile fields if user data updates
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setBio(user.bio || '');
      setSkills(user.skills?.join(', ') || '');
      setEducation(user.education || '');
      setExperience(user.experience || '');
    }
  }, [user]);

  const handleTabChange = (tabName) => {
    setSearchParams({ tab: tabName });
    setProfileSuccess(false);
    setProfileError('');
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSuccess(false);
    setProfileError('');

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('bio', bio);
      formData.append('skills', skills);
      formData.append('education', education);
      formData.append('experience', experience);

      if (resumeFile) {
        formData.append('resume', resumeFile);
      }

      await updateProfile(formData);
      setProfileSuccess(true);
      setResumeFile(null); // Clear selected file
    } catch (err) {
      setProfileError(err.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'applied': return 'badge-info';
      case 'reviewed': return 'badge-warning';
      case 'shortlisted': return 'badge-success';
      case 'rejected': return 'badge-danger';
      default: return 'badge-secondary';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="container dashboard-page mt-4 mb-4">
      <div className="dashboard-header card">
        <h1>Candidate Portal</h1>
        <p>Manage your professional profile and track active applications</p>
      </div>

      <div className="dashboard-layout">
        {/* Navigation Sidebar */}
        <aside className="dashboard-sidebar card">
          <button
            className={`dashboard-tab-btn ${activeTab === 'applications' ? 'active' : ''}`}
            onClick={() => handleTabChange('applications')}
          >
            <Briefcase size={18} /> My Applications
          </button>
          <button
            className={`dashboard-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => handleTabChange('profile')}
          >
            <UserIcon size={18} /> Edit Profile
          </button>
        </aside>

        {/* Dashboard Main Content */}
        <main className="dashboard-main card">
          {activeTab === 'applications' ? (
            <div className="applications-tab-view">
              <h2>My Applications</h2>
              
              {loadingApps ? (
                <div className="spinner"></div>
              ) : applications.length > 0 ? (
                <div className="table-responsive mt-4">
                  <table className="dashboard-table">
                    <thead>
                      <tr>
                        <th>Job Title</th>
                        <th>Company</th>
                        <th>Applied On</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applications.map((app) => (
                        <tr key={app._id}>
                          <td>
                            {app.job ? (
                              <strong className="table-bold-link">{app.job.title}</strong>
                            ) : (
                              <span className="text-muted">Job Unavailable</span>
                            )}
                          </td>
                          <td>{app.job?.company || 'N/A'}</td>
                          <td>{formatDate(app.appliedAt)}</td>
                          <td>
                            <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                              {app.status}
                            </span>
                          </td>
                          <td>
                            {app.job ? (
                              <a href={`/jobs/${app.job._id}`} className="table-action-icon-btn" title="View Job Details">
                                <Eye size={16} /> View Job
                              </a>
                            ) : (
                              <span className="text-muted">-</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center mt-4 p-4">
                  <p className="text-muted mb-4">You haven't applied to any jobs yet.</p>
                  <a href="/jobs" className="btn btn-primary btn-sm">Explore Open Positions</a>
                </div>
              )}
            </div>
          ) : (
            <div className="profile-tab-view">
              <h2>Profile Settings</h2>
              <p className="section-subtitle mb-4">Keep your skills and resume up-to-date to attract recruiters</p>

              {profileSuccess && (
                <div className="alert alert-success mb-4">
                  <CheckCircle size={18} />
                  <span>Profile updated successfully!</span>
                </div>
              )}

              {profileError && (
                <div className="alert alert-error mb-4">
                  <AlertCircle size={18} />
                  <span>{profileError}</span>
                </div>
              )}

              <form onSubmit={handleProfileSubmit} className="profile-form">
                <div className="form-grid-two-col">
                  <div className="form-group">
                    <label htmlFor="prof-name">Full Name</label>
                    <input
                      id="prof-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="prof-skills">Skills (comma-separated)</label>
                    <input
                      id="prof-skills"
                      type="text"
                      placeholder="React, Node.js, CSS, MongoDB"
                      value={skills}
                      onChange={(e) => setSkills(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="prof-bio">Short Bio</label>
                  <textarea
                    id="prof-bio"
                    placeholder="Brief description of yourself and career goals..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="form-grid-two-col">
                  <div className="form-group">
                    <label htmlFor="prof-education">Education</label>
                    <input
                      id="prof-education"
                      type="text"
                      placeholder="B.S. in Computer Science"
                      value={education}
                      onChange={(e) => setEducation(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="prof-experience">Experience</label>
                    <input
                      id="prof-experience"
                      type="text"
                      placeholder="2+ years as Front-end Developer"
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group border-top-divider pt-4">
                  <label>Resume File</label>
                  {user?.resume ? (
                    <div className="existing-file-info card mb-4">
                      <FileText size={18} />
                      <div className="file-meta">
                        <span className="file-title">Current Resume on file:</span>
                        <a
                          href={`/uploads/${user.resume}`}
                          target="_blank"
                          rel="noreferrer"
                          className="file-link-download"
                        >
                          {user.resumeOriginalName || user.resume}
                        </a>
                      </div>
                    </div>
                  ) : (
                    <p className="text-muted mb-4">No resume uploaded yet. Recruiter will ask for it during application.</p>
                  )}

                  <div className="file-upload-zone">
                    <Upload size={20} className="upload-icon" />
                    <p>Click to upload a new resume (overwrites existing)</p>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.txt"
                      onChange={(e) => setResumeFile(e.target.files[0])}
                      className="file-input-hidden"
                    />
                    {resumeFile && (
                      <div className="selected-file-badge">
                        <FileText size={16} />
                        <span>{resumeFile.name}</span>
                      </div>
                    )}
                  </div>
                </div>

                <button type="submit" className="btn btn-primary mt-4" disabled={savingProfile}>
                  {savingProfile ? 'Saving Changes...' : 'Save Profile Details'}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default CandidateDashboard;
