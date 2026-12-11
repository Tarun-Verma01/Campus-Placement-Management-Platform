import { Link, useSearchParams } from 'react-router-dom';
import { useResources } from '../../hooks/index.js';
import { formatDate, STATUSES } from '../../lib/placement.js';
import {
  EmptyState,
  RefreshButton,
  ResourceState,
  SectionHeader,
  StatusBadge,
} from '../../components/common/UI.jsx';
import Icon from '../../components/common/Icon.jsx';

export default function Applications() {
  const resource = useResources(['/applications', '/jobs']);
  const [params, setParams] = useSearchParams();
  const [applications, jobs] = resource.data || [[], []];
  const jobsById = new Map(jobs.map((job) => [job._id, job]));
  const search = params.get('search') || '';
  const status = params.get('status') || 'all';
  const visible = applications.filter((application) => {
    const stateMatches =
      status === 'all' ||
      (status === 'active' && !['Selected', 'Rejected'].includes(application.status)) ||
      application.status === status;
    return (
      stateMatches &&
      [application.company, application.role]
        .join(' ')
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    );
  });
  function update(key, value) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (!value || value === 'all') next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: true },
    );
  }
  return (
    <>
      <SectionHeader
        eyebrow="EVERY STEP FORWARD"
        title="Submitted Applications"
        description="Track the placement applications you have submitted and monitor status updates."
      >
        <RefreshButton resource={resource}>Refresh status</RefreshButton>
      </SectionHeader>
      <div className="summary-strip">
        <div>
          <span>Total applications</span>
          <strong>{resource.data ? applications.length : '—'}</strong>
        </div>
        <div>
          <span>In progress</span>
          <strong>
            {resource.data
              ? applications.filter((a) => !['Selected', 'Rejected'].includes(a.status)).length
              : '—'}
          </strong>
        </div>
        <div>
          <span>Offers received</span>
          <strong>
            {resource.data ? applications.filter((a) => a.status === 'Selected').length : '—'}
          </strong>
        </div>
      </div>
      <div className="filters-toolbar compact-filters">
        <div className="filter-group search-group">
          <label htmlFor="application-search">Search applications</label>
          <div className="search-field">
            <Icon name="search" size={18} />
            <input
              id="application-search"
              className="filter-input"
              type="search"
              placeholder="Company or role"
              value={search}
              onChange={(event) => update('search', event.target.value)}
            />
          </div>
        </div>
        <div className="filter-group">
          <label htmlFor="application-filter">Application status</label>
          <select
            className="filter-select"
            id="application-filter"
            value={status}
            onChange={(event) => update('status', event.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="active">In progress</option>
            {STATUSES.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </div>
      </div>
      <ResourceState {...resource} retry={resource.refresh} />
      {resource.data && (
        <>
          <div className="results-summary">
            <p aria-live="polite">
              {visible.length} {visible.length === 1 ? 'application' : 'applications'} · Statuses
              refresh automatically
            </p>
            {(search || status !== 'all') && (
              <button type="button" className="text-button" onClick={() => setParams({})}>
                Clear filters
              </button>
            )}
          </div>
          <section className="app-list" aria-label="Submitted applications">
            {visible.length ? (
              visible.map((application) => {
                const job = jobsById.get(String(application.jobId?._id || application.jobId));
                return (
                  <article className="app-item" key={application._id}>
                    <div className="application-heading">
                      <div className="company-heading">
                        <span className="company-mark" aria-hidden="true">
                          {application.company?.slice(0, 2).toUpperCase()}
                        </span>
                        <div>
                          <h2>{application.company}</h2>
                          <p>{application.role}</p>
                        </div>
                      </div>
                      <StatusBadge status={application.status} />
                    </div>
                    <dl>
                      <div>
                        <dt>Location</dt>
                        <dd>{application.location || job?.location || 'Not available'}</dd>
                      </div>
                      <div>
                        <dt>Package</dt>
                        <dd>{application.salary || job?.salary || 'Not available'}</dd>
                      </div>
                      <div>
                        <dt>Applied on</dt>
                        <dd>{formatDate(application.appliedAt)}</dd>
                      </div>
                      <div>
                        <dt>Job listing</dt>
                        <dd>
                          {job ? (
                            <Link
                              to={`/student/jobs?search=${encodeURIComponent(application.company)}`}
                              className="inline-link"
                            >
                              View opportunity <Icon name="arrowRight" size={14} />
                            </Link>
                          ) : (
                            'Listing closed or removed'
                          )}
                        </dd>
                      </div>
                    </dl>
                    {application.statusHistory?.length > 0 && (
                      <div className="application-history" aria-label="Application status history">
                        {[
                          ...application.statusHistory.slice(-3).map((item) => item.status),
                          application.status,
                        ].map((value, index, array) => (
                          <span
                            key={`${index}-${value}`}
                            className={index === array.length - 1 ? 'history-current' : ''}
                          >
                            <span className="history-dot" />
                            {value}
                            {index < array.length - 1 && <Icon name="arrowRight" size={13} />}
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })
            ) : (
              <EmptyState
                icon="applications"
                title={
                  applications.length
                    ? 'No applications match these filters'
                    : 'Your journey starts with one application'
                }
                description={
                  applications.length
                    ? 'Try a different company or status to find the application you are looking for.'
                    : 'Find a role that fits your profile and apply. Your progress will be right here.'
                }
              >
                {applications.length ? (
                  <button type="button" className="btn btn-outline" onClick={() => setParams({})}>
                    Clear filters
                  </button>
                ) : (
                  <Link to="/student/jobs" className="btn btn-primary">
                    Browse opportunities <Icon name="arrowRight" size={16} />
                  </Link>
                )}
              </EmptyState>
            )}
          </section>
        </>
      )}
    </>
  );
}
