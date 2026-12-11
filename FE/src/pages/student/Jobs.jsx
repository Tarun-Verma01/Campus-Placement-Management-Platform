import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.js';
import { api } from '../../services/api.js';
import { useResources } from '../../hooks/index.js';
import { filterJobs, formatDate, isEligible, isOpen, skillMatch } from '../../lib/placement.js';
import {
  EmptyState,
  Message,
  RefreshButton,
  ResourceState,
  SectionHeader,
} from '../../components/common/UI.jsx';
import Icon from '../../components/common/Icon.jsx';

function JobCard({ job, student, applied, onApplied, justApplied }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const eligible = isEligible(student, job);
  const open = isOpen(job);
  const match = skillMatch(student, job);
  const label = applied ? 'Applied' : !open ? 'Closed' : eligible ? 'Eligible' : 'Not Eligible';
  async function apply() {
    if (pending || applied || !eligible || !open) return;
    setPending(true);
    setError('');
    try {
      onApplied(await api('/applications', { method: 'POST', body: { jobId: job._id } }));
    } catch (err) {
      if (err.status === 409) onApplied({ jobId: job._id });
      setError(err.message);
    } finally {
      setPending(false);
    }
  }
  return (
    <article className="job-card" role="listitem">
      <div className="job-card-header">
        <div className="company-heading">
          <span className="company-mark" aria-hidden="true">
            {job.company?.slice(0, 2).toUpperCase()}
          </span>
          <div>
            <h3 className="job-company">{job.company}</h3>
            <p className="job-role">{job.role}</p>
          </div>
        </div>
        <span
          className={`status-badge ${applied ? 'status-applied' : eligible && open ? 'status-eligible' : 'status-not-eligible'}`}
        >
          <span className="status-dot" aria-hidden="true" />
          {label}
        </span>
      </div>
      <div className="job-meta-row">
        <span className="job-meta-item job-location">
          <Icon name="location" size={15} />
          {job.location}
        </span>
        <span className="job-meta-item job-salary">
          <Icon name="wallet" size={15} />
          {job.salary}
        </span>
      </div>
      <hr className="job-divider" />
      <div className="job-details">
        <div className="job-detail-row">
          <span className="detail-label">Min. CGPA</span>
          <span className="detail-value">{job.minCGPA}</span>
        </div>
        <div className="job-detail-row">
          <span className="detail-label">Branches</span>
          <div className="branch-tags">
            {(job.branches || []).map((branch) => (
              <span className="branch-tag" key={branch}>
                {branch}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="job-skills">
        <div className="job-skills-label">Required Skills</div>
        <div className="skill-tags">
          {job.requiredSkills?.length ? (
            job.requiredSkills.map((skill) => (
              <span className="skill-tag" key={skill}>
                {skill}
              </span>
            ))
          ) : (
            <span className="muted-copy">No specific skills listed</span>
          )}
        </div>
      </div>
      <div className="skill-match-section">
        <div className="skill-match-header">
          <span className="skill-match-label">Skill Match</span>
          <span className="skill-match-value">{match}%</span>
        </div>
        <div
          className="skill-match-bar"
          role="progressbar"
          aria-valuenow={match}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Skill match percentage"
        >
          <div className="skill-match-fill" style={{ width: `${match}%` }} />
        </div>
      </div>
      {!eligible && open && !applied && (
        <p className="eligibility-note">
          <Icon name="info" size={14} />
          Your branch or CGPA does not meet this role’s criteria.
        </p>
      )}
      <div className="job-card-footer">
        <span className="job-deadline">
          <Icon name="clock" size={14} />
          {open ? 'Apply by' : 'Closed'} {formatDate(job.deadline)}
        </span>
        <button
          type="button"
          className="btn-apply"
          disabled={pending || applied || !open || !eligible}
          onClick={apply}
        >
          {pending
            ? 'Applying…'
            : applied
              ? 'Applied'
              : !open
                ? 'Closed'
                : !eligible
                  ? 'Not Eligible'
                  : 'Apply Now'}
        </button>
      </div>
      {applied && (
        <Link
          className="job-application-link"
          to={`/student/applications?search=${encodeURIComponent(job.company)}`}
        >
          View application <Icon name="arrowRight" size={14} />
        </Link>
      )}
      <Message
        error={error}
        success={justApplied && !error ? 'Application submitted successfully.' : ''}
      />
    </article>
  );
}

export default function Jobs() {
  const { session } = useAuth();
  const resource = useResources(['/jobs', '/applications']);
  const [submitted, setSubmitted] = useState([]);
  const [params, setParams] = useSearchParams();
  const [jobs, applications] = resource.data || [[], []];
  const appliedIds = new Set(
    [...applications, ...submitted].map((a) => String(a.jobId?._id || a.jobId)),
  );
  const filters = {
    search: params.get('search') || '',
    status: params.get('status') || 'all',
    location: params.get('location') || '',
    sort: params.get('sort') || 'recommended',
  };
  const filtered = filterJobs(jobs, session.user, appliedIds, filters);
  const actionableCount = jobs.filter(
    (job) => isOpen(job) && isEligible(session.user, job) && !appliedIds.has(job._id),
  ).length;
  function update(values) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        for (const [key, value] of Object.entries(values)) {
          if (!value || value === 'all' || value === 'recommended') next.delete(key);
          else next.set(key, value);
        }
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  }
  const hasFilters = Boolean(filters.search || filters.location || filters.status !== 'all');
  return (
    <>
      <SectionHeader
        eyebrow="YOUR NEXT OPPORTUNITY"
        title="Find Your Next Opportunity"
        description="Explore placement opportunities matched to your academic profile and skills."
      >
        <RefreshButton resource={resource} />
      </SectionHeader>
      <div className="opportunity-banner">
        <div>
          <span className="banner-icon">
            <Icon name="briefcase" size={23} />
          </span>
          <p>
            <strong>
              {resource.data
                ? `${actionableCount} ${actionableCount === 1 ? 'role' : 'roles'} ready for your application`
                : 'Checking your eligibility…'}
            </strong>
            <span>
              Your profile: {session.user.branch} · {session.user.cgpa} CGPA
            </span>
          </p>
        </div>
        <Link to="/student/profile">
          Update profile <Icon name="arrowRight" size={16} />
        </Link>
      </div>
      <div className="filters-toolbar">
        <div className="filters-row">
          <div className="filter-group search-group">
            <label htmlFor="job-search">Search opportunities</label>
            <div className="search-field">
              <Icon name="search" size={18} />
              <input
                className="filter-input"
                id="job-search"
                type="search"
                placeholder="Company, role, or skill"
                value={filters.search}
                onChange={(event) => update({ search: event.target.value })}
              />
            </div>
          </div>
          <div className="filter-group">
            <label htmlFor="job-status">Show</label>
            <select
              className="filter-select"
              id="job-status"
              value={filters.status}
              onChange={(event) => update({ status: event.target.value })}
            >
              <option value="all">All opportunities</option>
              <option value="eligible">Eligible roles</option>
              <option value="open">Open roles</option>
              <option value="applied">Applied</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <div className="filter-group">
            <label htmlFor="job-location">Location</label>
            <select
              className="filter-select"
              id="job-location"
              value={filters.location}
              onChange={(event) => update({ location: event.target.value })}
            >
              <option value="">All locations</option>
              {[...new Set(jobs.map((job) => job.location))].sort().map((location) => (
                <option key={location}>{location}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label htmlFor="job-sort">Sort by</label>
            <select
              className="filter-select"
              id="job-sort"
              value={filters.sort}
              onChange={(event) => update({ sort: event.target.value })}
            >
              <option value="recommended">Recommended</option>
              <option value="deadline">Deadline</option>
              <option value="match">Skill match</option>
              <option value="company">Company name</option>
            </select>
          </div>
        </div>
      </div>
      <ResourceState {...resource} retry={resource.refresh} />
      {resource.data && (
        <>
          <div className="results-summary">
            <p aria-live="polite">
              Showing <strong>{filtered.length}</strong> of {jobs.length} opportunities
            </p>
            {hasFilters && (
              <button type="button" className="text-button" onClick={() => setParams({})}>
                Clear filters
              </button>
            )}
          </div>
          <div id="jobsContainer" role="list" aria-label="Placement opportunities">
            {filtered.length ? (
              filtered.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  student={session.user}
                  applied={appliedIds.has(job._id)}
                  justApplied={submitted.some((a) => String(a.jobId) === job._id)}
                  onApplied={(application) =>
                    setSubmitted((previous) => [...previous, application])
                  }
                />
              ))
            ) : (
              <EmptyState
                title={
                  hasFilters ? 'No roles match these filters' : 'New opportunities are on their way'
                }
                description={
                  hasFilters
                    ? 'Try another company, skill, or location, or clear your filters to see every opportunity.'
                    : 'Keep your profile ready. New campus opportunities will appear here when the placement team posts them.'
                }
              >
                {hasFilters ? (
                  <button type="button" className="btn btn-outline" onClick={() => setParams({})}>
                    Clear filters
                  </button>
                ) : (
                  <Link to="/student/profile" className="btn btn-primary">
                    Review your profile
                  </Link>
                )}
              </EmptyState>
            )}
          </div>
        </>
      )}
    </>
  );
}
