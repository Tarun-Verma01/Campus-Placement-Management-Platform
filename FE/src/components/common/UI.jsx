import Icon from './Icon.jsx';

export function Message({ error, success }) {
  if (!error && !success) return null;
  return (
    <p
      className={`form-message form-message-${error ? 'error' : 'success'}`}
      role={error ? 'alert' : 'status'}
    >
      {error || success}
    </p>
  );
}

export function ResourceState({ loading, error, retry, data }) {
  if (error)
    return (
      <div className={data ? 'data-warning' : 'card resource-error'} role="alert">
        <Icon name="info" size={22} />
        <div>
          <strong>
            {data ? 'Could not refresh this view' : 'Something interrupted the connection'}
          </strong>
          <p>{error}</p>
        </div>
        <button type="button" className="btn btn-outline btn-small" onClick={retry}>
          Try again
        </button>
      </div>
    );
  if (loading && !data)
    return (
      <div className="loading-state" role="status" aria-live="polite">
        <span className="sr-only">Loading your workspace…</span>
        <div className="skeleton skeleton-title" />
        <div className="skeleton-grid">
          {[0, 1, 2].map((index) => (
            <div className="card skeleton-card" key={index}>
              <span className="skeleton" />
              <span className="skeleton" />
              <span className="skeleton" />
            </div>
          ))}
        </div>
      </div>
    );
  return null;
}

export function SectionHeader({ title, description, children, eyebrow }) {
  return (
    <header className="section-header">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        <p className="section-sub">{description}</p>
      </div>
      {children && <div className="section-header-actions">{children}</div>}
    </header>
  );
}

export function EmptyState({ title, description, icon = 'search', children }) {
  return (
    <div className="empty-state improved-empty">
      <span className="empty-illustration">
        <Icon name={icon} size={28} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {children && <div className="empty-actions">{children}</div>}
    </div>
  );
}

export function RefreshButton({ resource, children = 'Refresh' }) {
  return (
    <button
      type="button"
      className="btn btn-outline"
      onClick={resource.refresh}
      disabled={resource.loading}
    >
      <Icon name="refresh" size={16} className={resource.loading ? 'is-spinning' : undefined} />
      {resource.loading ? 'Updating…' : children}
    </button>
  );
}

export function StatCard({ label, value, caption, color, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <h4>{label}</h4>
        <span className={`stat-icon stat-icon--${color}`}>
          <Icon name={icon} />
        </span>
      </div>
      <div className="stat-bottom">
        <p>{value}</p>
        <span className="stat-caption">{caption}</span>
      </div>
    </div>
  );
}

export function StatusBadge({ status = 'Applied' }) {
  const styles = {
    Applied: 'applied',
    Shortlisted: 'shortlisted',
    Interview: 'interview',
    Selected: 'selected',
    Rejected: 'rejected',
    Active: 'active',
    Blocked: 'blocked',
  };
  return <span className={`badge badge-${styles[status] || 'neutral'}`}>{status}</span>;
}
