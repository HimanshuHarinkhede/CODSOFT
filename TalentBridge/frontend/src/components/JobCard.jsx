import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Briefcase, DollarSign, Calendar } from 'lucide-react';

const JobCard = ({ job }) => {
  const { _id, title, company, location, type, salary, createdAt, category } = job;

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getJobTypeClass = (jobType) => {
    switch (jobType) {
      case 'Full-time': return 'badge-primary';
      case 'Part-time': return 'badge-info';
      case 'Remote': return 'badge-success';
      case 'Contract': return 'badge-warning';
      case 'Internship': return 'badge-danger';
      default: return 'badge-secondary';
    }
  };

  return (
    <article className="card job-card-item">
      <div className="job-card-header">
        <div>
          <span className="badge badge-secondary mb-4">{category}</span>
          <h3 className="job-card-title">
            <Link to={`/jobs/${_id}`}>{title}</Link>
          </h3>
          <p className="job-card-company">{company}</p>
        </div>
        <span className={`badge ${getJobTypeClass(type)}`}>{type}</span>
      </div>

      <div className="job-card-details">
        <div className="detail-item">
          <MapPin size={16} />
          <span>{location}</span>
        </div>
        {salary && (
          <div className="detail-item">
            <DollarSign size={16} />
            <span>{salary}</span>
          </div>
        )}
        <div className="detail-item">
          <Calendar size={16} />
          <span>{formatDate(createdAt)}</span>
        </div>
      </div>

      <div className="job-card-footer">
        <Link to={`/jobs/${_id}`} className="btn btn-secondary btn-sm">
          View Details
        </Link>
      </div>
    </article>
  );
};

export default JobCard;
