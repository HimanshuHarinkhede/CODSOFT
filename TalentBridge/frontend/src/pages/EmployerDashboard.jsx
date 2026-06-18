import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { PlusCircle, Briefcase, Users, FileText, Globe, CheckCircle, AlertCircle, Edit, Trash2, ExternalLink, Download } from 'lucide-react';

const EmployerDashboard = () => {
  const { user, updateProfile } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'listings';
  const editJobId = searchParams.get('edit');

  const [myJobs, setMyJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);

  // Applicant Tracker state
  const [selectedJobId, setSelectedJobId] = useState('');
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  // Job Form States (Post/Edit)
  const [jobTitle, setJobTitle] = useState('');
  const [jobCategory, setJobCategory] = useState('');
  const [jobLocation, setJobLocation] = useState('');
  const [jobType, setJobType] = useState('Full-time');
  const [jobSalary, setJobSalary] = useState('');
  const [jobExperience, setJobExperience] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [jobRequirements, setJobRequirements] = useState('');

  const [savingJob, setSavingJob] = useState(false);
  const [jobSuccess, setJobSuccess] = useState('');
  const [jobError, setJobError] = useState('');

  // Company Settings States
  const [companyName, setCompanyName] = useState(user?.companyName || '');
  const [companyWebsite, setCompanyWebsite] = useState(user?.companyWebsite || '');
  const [companyDescription, setCompanyDescription] = useState(user?.companyDescription || '');

  const [savingCompany, setSavingCompany] = useState(false);
  const [companySuccess, setCompanySuccess] = useState(false);
  const [companyError, setCompanyError] = useState('');

  // Categories & Job Types
  const categories = ['Technology', 'Design & Creative', 'Finance', 'Marketing', 'Healthcare', 'Sales', 'Customer Support', 'Operations'];
  const jobTypes = ['Full-time', 'Part-time', 'Remote', 'Contract', 'Internship'];

  // Fetch employer's listings
  const fetchMyJobsListings = async () => {
    setLoadingJobs(true);
    try {
      const data = await api.get('/api/jobs/my/listings');
      setMyJobs(data);

      // Auto-select first job for applicants view if none selected
      if (data.length > 0 && !selectedJobId) {
        setSelectedJobId(data[0]._id);
      }
    } catch (err) {
      console.error('Failed to load listings:', err.message);
    } finally {
      setLoadingJobs(false);
    }
  };

  useEffect(() => {
    fetchMyJobsListings();
  }, []);

  // Sync profile details
  useEffect(() => {
    if (user) {
      setCompanyName(user.companyName || '');
      setCompanyWebsite(user.companyWebsite || '');
      setCompanyDescription(user.companyDescription || '');
    }
  }, [user]);

  // Handle URL edit param triggers tab switch and populate form
  useEffect(() => {
    if (editJobId) {
      const loadJobToEdit = async () => {
        try {
          const job = await api.get(`/api/jobs/${editJobId}`);
          setJobTitle(job.title);
          setJobCategory(job.category);
          setJobLocation(job.location);
          setJobType(job.type);
          setJobSalary(job.salary || '');
          setJobExperience(job.experienceLevel || '');
          setJobDescription(job.description);
          setJobRequirements(job.requirements?.join(', ') || '');
          
          setSearchParams({ tab: 'post', edit: editJobId });
        } catch (err) {
          console.error('Failed to load job details for edit:', err.message);
          setSearchParams({ tab: 'listings' });
        }
      };
      loadJobToEdit();
    } else if (activeTab === 'post' && !editJobId) {
      // Clear form when going to "post new job" tab empty
      clearJobForm();
    }
  }, [editJobId, activeTab]);

  // Load applicants for selected job
  useEffect(() => {
    if (activeTab === 'applicants' && selectedJobId) {
      const fetchApplicants = async () => {
        setLoadingApplicants(true);
        try {
          const data = await api.get(`/api/applications/job/${selectedJobId}`);
          setApplicants(data);
        } catch (err) {
          console.error('Failed to fetch applicants:', err.message);
        } finally {
          setLoadingApplicants(false);
        }
      };
      fetchApplicants();
    }
  }, [selectedJobId, activeTab]);

  const clearJobForm = () => {
    setJobTitle('');
    setJobCategory('');
    setJobLocation('');
    setJobType('Full-time');
    setJobSalary('');
    setJobExperience('');
    setJobDescription('');
    setJobRequirements('');
    setJobError('');
    setJobSuccess('');
  };

  const handleTabChange = (tabName) => {
    setSearchParams({ tab: tabName });
    setJobSuccess('');
    setJobError('');
    setCompanySuccess(false);
    setCompanyError('');
  };

  // Job Submission Handler (Post or Update)
  const handleJobSubmit = async (e) => {
    e.preventDefault();
    setSavingJob(true);
    setJobError('');
    setJobSuccess('');

    if (!jobTitle || !jobCategory || !jobLocation || !jobDescription) {
      setJobError('Please fill in all required fields.');
      setSavingJob(false);
      return;
    }

    try {
      const payload = {
        title: jobTitle,
        category: jobCategory,
        location: jobLocation,
        type: jobType,
        salary: jobSalary,
        experienceLevel: jobExperience,
        description: jobDescription,
        requirements: jobRequirements,
      };

      if (editJobId) {
        await api.put(`/api/jobs/${editJobId}`, payload);
        setJobSuccess('Job listing updated successfully!');
      } else {
        await api.post('/api/jobs', payload);
        setJobSuccess('Job listing posted successfully!');
        clearJobForm();
      }

      // Refresh listings
      fetchMyJobsListings();
      setTimeout(() => {
        setSearchParams({ tab: 'listings' });
      }, 1500);

    } catch (err) {
      setJobError(err.message || 'Failed to submit job listing');
    } finally {
      setSavingJob(false);
    }
  };

  // Delete Job listing
  const handleDeleteJob = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job listing?')) {
      try {
        await api.delete(`/api/jobs/${jobId}`);
        setMyJobs(myJobs.filter(j => j._id !== jobId));
        alert('Job listing deleted.');
      } catch (err) {
        alert(err.message || 'Failed to delete listing');
      }
    }
  };

  // Change Application Status
  const handleStatusChange = async (appId, newStatus) => {
    try {
      const updatedApp = await api.put(`/api/applications/${appId}/status`, { status: newStatus });
      setApplicants(applicants.map(app => app._id === appId ? { ...app, status: updatedApp.status } : app));
      alert(`Status updated to: ${newStatus.toUpperCase()}`);
    } catch (err) {
      alert(err.message || 'Failed to update status');
    }
  };

  // Company Profile Submit
  const handleCompanySubmit = async (e) => {
    e.preventDefault();
    setSavingCompany(true);
    setCompanySuccess(false);
    setCompanyError('');

    try {
      const payload = {
        companyName,
        companyWebsite,
        companyDescription,
      };
      await updateProfile(payload);
      setCompanySuccess(true);
    } catch (err) {
      setCompanyError(err.message || 'Failed to update company profile');
    } finally {
      setSavingCompany(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className="container dashboard-page mt-4 mb-4">
      <div className="dashboard-header card">
        <h1>Employer Portal</h1>
        <p>Post job openings, manage active listings, and review incoming candidates</p>
      </div>

      <div className="dashboard-layout">
        {/* Navigation Sidebar */}
        <aside className="dashboard-sidebar card">
          <button
            className={`dashboard-tab-btn ${activeTab === 'listings' ? 'active' : ''}`}
            onClick={() => handleTabChange('listings')}
          >
            <Briefcase size={18} /> Job Listings
          </button>
          <button
            className={`dashboard-tab-btn ${activeTab === 'applicants' ? 'active' : ''}`}
            onClick={() => handleTabChange('applicants')}
          >
            <Users size={18} /> Applicant Tracker
          </button>
          <button
            className={`dashboard-tab-btn ${activeTab === 'post' ? 'active' : ''}`}
            onClick={() => handleTabChange('post')}
          >
            <PlusCircle size={18} /> {editJobId ? 'Edit Job' : 'Post a Job'}
          </button>
          <button
            className={`dashboard-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => handleTabChange('profile')}
          >
            <Globe size={18} /> Company Settings
          </button>
        </aside>

        {/* Dashboard Main Content */}
        <main className="dashboard-main card">
          {/* Listings Tab */}
          {activeTab === 'listings' && (
            <div className="listings-tab-view">
              <div className="tab-title-row">
                <h2>Active Listings</h2>
                <button onClick={() => handleTabChange('post')} className="btn btn-primary btn-sm">
                  <PlusCircle size={16} /> Post Job
                </button>
              </div>

              {loadingJobs ? (
                <div className="spinner"></div>
              ) : myJobs.length > 0 ? (
                <div className="table-responsive mt-4">
                  <table className="dashboard-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Location</th>
                        <th>Type</th>
                        <th>Posted On</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myJobs.map((job) => (
                        <tr key={job._id}>
                          <td><strong>{job.title}</strong></td>
                          <td>{job.location}</td>
                          <td>{job.type}</td>
                          <td>{formatDate(job.createdAt)}</td>
                          <td className="actions-cell">
                            <button
                              onClick={() => {
                                setSelectedJobId(job._id);
                                handleTabChange('applicants');
                              }}
                              className="btn btn-secondary btn-sm"
                              title="View Applicants"
                            >
                              <Users size={14} /> Applicants
                            </button>
                            <button
                              onClick={() => setSearchParams({ edit: job._id })}
                              className="icon-btn-edit"
                              title="Edit Job"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={() => handleDeleteJob(job._id)}
                              className="icon-btn-delete"
                              title="Delete Job"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center mt-4 p-4">
                  <p className="text-muted mb-4">You haven't posted any job openings yet.</p>
                  <button onClick={() => handleTabChange('post')} className="btn btn-primary btn-sm">Create First Job Post</button>
                </div>
              )}
            </div>
          )}

          {/* Applicant Tracker Tab */}
          {activeTab === 'applicants' && (
            <div className="applicants-tab-view">
              <h2>Applicant Tracker</h2>
              
              <div className="job-selection-bar form-group mt-4">
                <label htmlFor="select-active-job">Select Job Posting</label>
                <select
                  id="select-active-job"
                  value={selectedJobId}
                  onChange={(e) => setSelectedJobId(e.target.value)}
                >
                  <option value="">-- Select a Job Post --</option>
                  {myJobs.map((job) => (
                    <option key={job._id} value={job._id}>{job.title} ({job.location})</option>
                  ))}
                </select>
              </div>

              {loadingApplicants ? (
                <div className="spinner"></div>
              ) : !selectedJobId ? (
                <p className="text-center text-muted mt-4">Select one of your jobs to view candidates.</p>
              ) : applicants.length > 0 ? (
                <div className="applicants-list-stack mt-4">
                  {applicants.map((app) => (
                    <div key={app._id} className="applicant-item card">
                      <div className="applicant-item-header">
                        <div>
                          <h3>{app.candidate?.name || 'Candidate'}</h3>
                          <p className="email">{app.candidate?.email}</p>
                        </div>
                        
                        <div className="status-selector">
                          <label>Status</label>
                          <select
                            value={app.status}
                            onChange={(e) => handleStatusChange(app._id, e.target.value)}
                            className={`badge ${
                              app.status === 'shortlisted' ? 'badge-success' :
                              app.status === 'rejected' ? 'badge-danger' :
                              app.status === 'reviewed' ? 'badge-warning' : 'badge-info'
                            }`}
                          >
                            <option value="applied">Applied</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="shortlisted">Shortlisted</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </div>
                      </div>

                      <div className="applicant-item-body mt-4">
                        {app.candidate?.bio && (
                          <div className="bio-block">
                            <strong>Bio:</strong> <p>{app.candidate.bio}</p>
                          </div>
                        )}

                        <div className="grid-details mt-4">
                          {app.candidate?.skills && app.candidate.skills.length > 0 && (
                            <div>
                              <strong>Skills:</strong>
                              <div className="skills-tags-list mt-2">
                                {app.candidate.skills.map((skill, idx) => (
                                  <span key={idx} className="badge badge-primary">{skill}</span>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="academic-details">
                            {app.candidate?.education && <p><strong>Education:</strong> {app.candidate.education}</p>}
                            {app.candidate?.experience && <p><strong>Experience:</strong> {app.candidate.experience}</p>}
                          </div>
                        </div>

                        {app.coverLetter && (
                          <div className="cover-letter-block card mt-4">
                            <strong>Cover Letter:</strong>
                            <p className="pre-line-text mt-2">{app.coverLetter}</p>
                          </div>
                        )}
                      </div>

                      <div className="applicant-item-footer mt-4 border-top-divider pt-4">
                        <a
                          href={`/uploads/${app.resumePath}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-secondary btn-sm"
                        >
                          <Download size={14} /> Open Resume
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center mt-4 p-4 card">
                  <p className="text-muted">No candidates have applied for this position yet.</p>
                </div>
              )}
            </div>
          )}

          {/* Job Post/Edit Tab */}
          {activeTab === 'post' && (
            <div className="post-tab-view">
              <h2>{editJobId ? 'Edit Job Posting' : 'Post a Job Opening'}</h2>
              <p className="section-subtitle mb-4">Provide clear description and requirements to find the best candidate match</p>

              {jobSuccess && (
                <div className="alert alert-success mb-4">
                  <CheckCircle size={18} />
                  <span>{jobSuccess}</span>
                </div>
              )}

              {jobError && (
                <div className="alert alert-error mb-4">
                  <AlertCircle size={18} />
                  <span>{jobError}</span>
                </div>
              )}

              <form onSubmit={handleJobSubmit} className="job-post-form">
                <div className="form-grid-two-col">
                  <div className="form-group">
                    <label htmlFor="job-title">Job Title *</label>
                    <input
                      id="job-title"
                      type="text"
                      placeholder="e.g. Senior Frontend Engineer"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="job-category">Category *</label>
                    <select
                      id="job-category"
                      value={jobCategory}
                      onChange={(e) => setJobCategory(e.target.value)}
                      required
                    >
                      <option value="">-- Select Category --</option>
                      {categories.map((cat, i) => (
                        <option key={i} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-grid-three-col">
                  <div className="form-group">
                    <label htmlFor="job-location">Location *</label>
                    <input
                      id="job-location"
                      type="text"
                      placeholder="e.g. San Francisco, CA or Remote"
                      value={jobLocation}
                      onChange={(e) => setJobLocation(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="job-type">Job Type *</label>
                    <select
                      id="job-type"
                      value={jobType}
                      onChange={(e) => setJobType(e.target.value)}
                      required
                    >
                      {jobTypes.map((t, i) => (
                        <option key={i} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="job-salary">Salary Range</label>
                    <input
                      id="job-salary"
                      type="text"
                      placeholder="e.g. $90k - $120k"
                      value={jobSalary}
                      onChange={(e) => setJobSalary(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="job-experience">Experience Level</label>
                  <input
                    id="job-experience"
                    type="text"
                    placeholder="e.g. 3+ years, Mid-level"
                    value={jobExperience}
                    onChange={(e) => setJobExperience(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="job-requirements">Key Requirements (comma-separated)</label>
                  <input
                    id="job-requirements"
                    type="text"
                    placeholder="React, REST APIs, Git, Unit Testing"
                    value={jobRequirements}
                    onChange={(e) => setJobRequirements(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="job-description">Job Description *</label>
                  <textarea
                    id="job-description"
                    placeholder="Detailed description of the role, responsibilities, and benefits..."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    rows={8}
                    required
                  />
                </div>

                <div className="form-actions mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      clearJobForm();
                      setSearchParams({ tab: 'listings' });
                    }}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={savingJob}>
                    {savingJob ? 'Saving Openings...' : editJobId ? 'Update Listing' : 'Publish Job Listing'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Company Settings Tab */}
          {activeTab === 'profile' && (
            <div className="company-tab-view">
              <h2>Company Details</h2>
              <p className="section-subtitle mb-4">Complete your corporate details to look professional to prospective candidates</p>

              {companySuccess && (
                <div className="alert alert-success mb-4">
                  <CheckCircle size={18} />
                  <span>Company details updated successfully!</span>
                </div>
              )}

              {companyError && (
                <div className="alert alert-error mb-4">
                  <AlertCircle size={18} />
                  <span>{companyError}</span>
                </div>
              )}

              <form onSubmit={handleCompanySubmit} className="company-form">
                <div className="form-grid-two-col">
                  <div className="form-group">
                    <label htmlFor="comp-name">Company Name *</label>
                    <input
                      id="comp-name"
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="comp-website">Company Website</label>
                    <input
                      id="comp-website"
                      type="text"
                      placeholder="https://yourcompany.com"
                      value={companyWebsite}
                      onChange={(e) => setCompanyWebsite(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="comp-desc">Company Description</label>
                  <textarea
                    id="comp-desc"
                    placeholder="Tell candidates about your company's mission, team culture, and business domain..."
                    value={companyDescription}
                    onChange={(e) => setCompanyDescription(e.target.value)}
                    rows={5}
                  />
                </div>

                <button type="submit" className="btn btn-primary mt-4" disabled={savingCompany}>
                  {savingCompany ? 'Saving Details...' : 'Save Company Details'}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default EmployerDashboard;
