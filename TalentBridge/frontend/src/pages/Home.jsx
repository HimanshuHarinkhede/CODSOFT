import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import JobCard from '../components/JobCard';
import { Search, MapPin, Code, Palette, Landmark, BarChart2, MessageSquare, ShieldCheck, TrendingUp, Users } from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Categories list
  const categories = [
    { name: 'Technology', icon: <Code size={20} />, count: '1.2k+ jobs' },
    { name: 'Design & Creative', icon: <Palette size={20} />, count: '450+ jobs' },
    { name: 'Finance', icon: <Landmark size={20} />, count: '320+ jobs' },
    { name: 'Marketing', icon: <BarChart2 size={20} />, count: '600+ jobs' },
  ];

  useEffect(() => {
    const fetchFeaturedJobs = async () => {
      try {
        const jobs = await api.get('/api/jobs');
        // Get the first 3 jobs
        setFeaturedJobs(jobs.slice(0, 3));
      } catch (err) {
        console.error('Error fetching jobs:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchFeaturedJobs();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const queryParams = new URLSearchParams();
    if (keyword) queryParams.set('keyword', keyword);
    if (location) queryParams.set('location', location);
    navigate(`/jobs?${queryParams.toString()}`);
  };

  const handleCategoryClick = (categoryName) => {
    navigate(`/jobs?category=${encodeURIComponent(categoryName)}`);
  };

  return (
    <div className="home-page-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-content">
          <div className="hero-badge">⚡ Over 10,000+ open job positions</div>
          <h1>Discover Your Dream Career Path</h1>
          <p className="hero-subtitle">
            TalentBridge connects ambitious professionals with top-tier companies. Search thousands of listings updated daily.
          </p>

          <form onSubmit={handleSearchSubmit} className="search-bar-form">
            <div className="input-group">
              <Search size={20} className="input-icon" />
              <input
                type="text"
                placeholder="Job title, keywords, or company..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
            <div className="input-divider"></div>
            <div className="input-group">
              <MapPin size={20} className="input-icon" />
              <input
                type="text"
                placeholder="City, state, or remote..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary search-btn">
              Search Jobs
            </button>
          </form>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section container">
        <div className="section-header">
          <h2>Popular Categories</h2>
          <p>Explore opportunities in various industries</p>
        </div>
        <div className="categories-grid">
          {categories.map((cat, idx) => (
            <div
              key={idx}
              className="category-card"
              onClick={() => handleCategoryClick(cat.name)}
            >
              <div className="category-icon">{cat.icon}</div>
              <h3>{cat.name}</h3>
              <p>{cat.count}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="featured-section container">
        <div className="section-header">
          <h2>Featured Job Openings</h2>
          <p>Hand-picked jobs from outstanding companies</p>
        </div>

        {loading ? (
          <div className="spinner"></div>
        ) : featuredJobs.length > 0 ? (
          <div className="jobs-list-grid">
            {featuredJobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        ) : (
          <div className="empty-featured-state card text-center">
            <h3>No jobs available currently</h3>
            <p className="mb-4">Check back later or register to post jobs.</p>
            <Link to="/signup" className="btn btn-primary btn-sm">Get Started</Link>
          </div>
        )}

        {featuredJobs.length > 0 && (
          <div className="text-center mt-4">
            <Link to="/jobs" className="btn btn-secondary">
              View All Job Openings
            </Link>
          </div>
        )}
      </section>

      {/* Why Choose Us Section */}
      <section className="why-us-section">
        <div className="container">
          <div className="section-header text-center">
            <h2>Why Professionals Choose TalentBridge</h2>
            <p>Our platform is tailored to help you succeed at every stage</p>
          </div>
          <div className="features-three-col">
            <div className="why-card">
              <div className="why-icon-container">
                <ShieldCheck size={28} />
              </div>
              <h3>Secure & Trusted</h3>
              <p>Your candidate and company details are encrypted, verified, and secure from threats.</p>
            </div>
            <div className="why-card">
              <div className="why-icon-container">
                <TrendingUp size={28} />
              </div>
              <h3>Career Milestones</h3>
              <p>Move up in your field. Connect directly with hiring managers who value your qualifications.</p>
            </div>
            <div className="why-card">
              <div className="why-icon-container">
                <Users size={28} />
              </div>
              <h3>Direct Messaging</h3>
              <p>Receive real-time notifications on status changes (applied, shortlisted, reviewed) sent straight to your inbox.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
