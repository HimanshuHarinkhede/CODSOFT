import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import JobCard from '../components/JobCard';
import { Search, MapPin, Briefcase, Tag, RefreshCw } from 'lucide-react';

const JobListings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // State from URL query parameters
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [type, setType] = useState(searchParams.get('type') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Re-fetch jobs whenever searchParams change
  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      setError('');
      try {
        const query = new URLSearchParams();
        if (searchParams.get('keyword')) query.set('keyword', searchParams.get('keyword'));
        if (searchParams.get('location')) query.set('location', searchParams.get('location'));
        if (searchParams.get('type')) query.set('type', searchParams.get('type'));
        if (searchParams.get('category')) query.set('category', searchParams.get('category'));

        const data = await api.get(`/api/jobs?${query.toString()}`);
        setJobs(data);
      } catch (err) {
        setError(err.message || 'Failed to retrieve jobs');
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, [searchParams]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    const params = {};
    if (keyword) params.keyword = keyword;
    if (location) params.location = location;
    if (type) params.type = type;
    if (category) params.category = category;
    setSearchParams(params);
  };

  const handleClearFilters = () => {
    setKeyword('');
    setLocation('');
    setType('');
    setCategory('');
    setSearchParams({});
  };

  const categories = ['Technology', 'Design & Creative', 'Finance', 'Marketing', 'Healthcare', 'Sales', 'Customer Support', 'Operations'];
  const jobTypes = ['Full-time', 'Part-time', 'Remote', 'Contract', 'Internship'];

  return (
    <div className="container job-listings-page mt-4">
      <div className="section-header">
        <h1>Available Careers</h1>
        <p>Find your next role among our current open positions</p>
      </div>

      <div className="listings-layout">
        {/* Filters Sidebar */}
        <aside className="filters-sidebar card">
          <div className="sidebar-header-flex">
            <h3>Filter Jobs</h3>
            <button onClick={handleClearFilters} className="clear-filters-btn">
              <RefreshCw size={14} /> Clear All
            </button>
          </div>

          <form onSubmit={handleFilterSubmit} className="filters-form">
            <div className="form-group">
              <label htmlFor="search-keyword">Keyword</label>
              <div className="input-with-icon">
                <Search size={16} className="icon" />
                <input
                  id="search-keyword"
                  type="text"
                  placeholder="Job title, skills..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="search-location">Location</label>
              <div className="input-with-icon">
                <MapPin size={16} className="icon" />
                <input
                  id="search-location"
                  type="text"
                  placeholder="City, state or Remote"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="search-category">Category</label>
              <div className="input-with-icon">
                <Tag size={16} className="icon" />
                <select
                  id="search-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="">All Categories</option>
                  {categories.map((cat, i) => (
                    <option key={i} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="search-type">Job Type</label>
              <div className="input-with-icon">
                <Briefcase size={16} className="icon" />
                <select
                  id="search-type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  <option value="">All Types</option>
                  {jobTypes.map((t, i) => (
                    <option key={i} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full">
              Apply Filters
            </button>
          </form>
        </aside>

        {/* Listings Content */}
        <main className="listings-content">
          {loading ? (
            <div className="spinner"></div>
          ) : error ? (
            <div className="card text-center text-danger">
              <p>{error}</p>
            </div>
          ) : jobs.length > 0 ? (
            <div className="jobs-list-stack">
              <div className="results-count-bar">
                Showing {jobs.length} job openings matching your search
              </div>
              {jobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          ) : (
            <div className="card empty-listings-state text-center">
              <h3>No jobs found matching your filters</h3>
              <p className="mb-4">Try broadening your search or clearing active filters.</p>
              <button onClick={handleClearFilters} className="btn btn-secondary">
                Clear Filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default JobListings;
