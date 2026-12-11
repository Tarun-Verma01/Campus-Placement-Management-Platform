import { Link } from 'react-router-dom';
import Icon from '../../components/common/Icon.jsx';
import { useAuth } from '../../context/AuthContext.js';
import { useResources } from '../../hooks/index.js';
import { formatDate, isEligible, isOpen, profileProgress } from '../../lib/placement.js';
import { RefreshButton, ResourceState, StatCard } from '../../components/common/UI.jsx';

export default function Dashboard() {
  const { session } = useAuth();
  const resource = useResources(['/jobs', '/applications']);
  const progress = profileProgress(session.user);
  const [jobs, applications] = resource.data || [[], []];
  const openJobs = jobs.filter((job) => isOpen(job));
  const eligibleJobs = openJobs.filter((job) => isEligible(session.user, job));
  const appliedIds = new Set(
    applications.map((application) => String(application.jobId?._id || application.jobId)),
  );
  const upcoming = eligibleJobs
    .filter((job) => !appliedIds.has(job._id))
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 3);
  const stats = [
    ['Total Applications', applications.length, 'Submitted drives', 'indigo', 'applications'],
    [
      'Shortlisted',
      applications.filter((a) => a.status === 'Shortlisted').length,
      'In screening',
      'amber',
      'star',
    ],
    [
      'Interview',
      applications.filter((a) => a.status === 'Interview').length,
      'Interview stage',
      'blue',
      'briefcase',
    ],
    [
      'Selected',
      applications.filter((a) => a.status === 'Selected').length,
      'Offers received',
      'emerald',
      'check',
    ],
  ];
  return (
    <div className="dashboard-content dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <span className="eyebrow">YOUR PLACEMENT WORKSPACE</span>
          <h2>Welcome back, {session.user.name.split(' ')[0]}</h2>
          <p>A clear view of your progress. A confident next step.</p>
          <div className="welcome-meta">
            <span>{session.user.branch}</span>
            <span>{session.user.cgpa} CGPA</span>
            <span>
              {progress.complete} of {progress.total} profile sections ready
            </span>
          </div>
        </div>
        <div className="welcome-actions">
          <Link to="/student/jobs" className="btn btn-primary">
            Explore opportunities <Icon name="arrowRight" size={17} />
          </Link>
          <RefreshButton resource={resource} />
        </div>
      </div>
      <ResourceState {...resource} retry={resource.refresh} />
      {resource.data && (
        <>
          <section
            className="dashboard-section dashboard-overview"
            aria-labelledby="overviewHeading"
          >
            <h3 id="overviewHeading">Application Overview</h3>
            <div className="stats">
              {stats.map(([label, value, caption, color, icon]) => (
                <StatCard key={label} {...{ label, value, caption, color, icon }} />
              ))}
            </div>
          </section>
          <section
            className="dashboard-section eligibility-section"
            aria-labelledby="eligibilityHeading"
          >
            <h3 id="eligibilityHeading">Eligibility Snapshot</h3>
            <div className="card eligibility-snapshot">
              <div className="eligibility-content">
                <h4>Placement Eligibility</h4>
                <p>
                  Eligible for {eligibleJobs.length} of {openJobs.length} open postings
                </p>
              </div>
              <Link to="/student/jobs?status=eligible" className="btn btn-outline">
                View eligible roles <span className="count-pill">{eligibleJobs.length}</span>
                <Icon name="arrowRight" size={15} />
              </Link>
            </div>
          </section>
          <section
            className="dashboard-section deadlines-section"
            aria-labelledby="deadlinesHeading"
          >
            <div className="section-title-row">
              <h3 id="deadlinesHeading">Upcoming Deadlines</h3>
              <Link to="/student/jobs">
                View all opportunities <Icon name="arrowRight" size={14} />
              </Link>
            </div>
            <div className="deadline-list">
              {upcoming.length ? (
                upcoming.map((job) => (
                  <div className="card" key={job._id}>
                    <h4>{job.company}</h4>
                    <p>{job.role}</p>
                    <p>Deadline: {formatDate(job.deadline)}</p>
                    <Link
                      className="inline-link"
                      to={`/student/jobs?search=${encodeURIComponent(job.company)}`}
                    >
                      View role <Icon name="arrowRight" size={14} />
                    </Link>
                  </div>
                ))
              ) : (
                <div className="card empty" style={{ gridColumn: '1 / -1' }}>
                  No upcoming eligible deadlines right now.
                </div>
              )}
            </div>
          </section>
          <section className="profile-checklist card">
            <div>
              <span className="eyebrow">READY FOR WHAT’S NEXT</span>
              <h3>Your profile checklist</h3>
              <p>Keep your details current so your eligibility and skill matches stay accurate.</p>
              <Link className="inline-link" to="/student/profile">
                Review your profile <Icon name="arrowRight" size={15} />
              </Link>
            </div>
            <div className="checklist-items">
              {progress.checks.map(([label, done]) => (
                <div key={label}>
                  <span className={`checklist-check${done ? ' complete' : ''}`}>
                    <Icon name={done ? 'check' : 'user'} size={16} />
                  </span>
                  <span>{label}</span>
                  <strong>{done ? 'Ready' : 'Add details'}</strong>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
