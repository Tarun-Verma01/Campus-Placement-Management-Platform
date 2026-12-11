import { useState } from 'react';
import { Outlet, useOutletContext, useSearchParams } from 'react-router-dom';
import Icon from '../../components/common/Icon.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { api } from '../../services/api.js';
import { useResources } from '../../hooks/index.js';
import {
  dateInputValue,
  formatDate,
  isOpen,
  normalizeBranch,
  splitList,
  STATUSES,
} from '../../lib/placement.js';
import {
  Message,
  RefreshButton,
  ResourceState,
  SectionHeader,
  StatCard,
  StatusBadge,
} from '../../components/common/UI.jsx';

export function AdminData() {
  const resource = useResources(['/students', '/jobs', '/applications']);
  const [students, jobs, applications] = resource.data || [[], [], []];
  return (
    <>
      <ResourceState {...resource} retry={resource.refresh} />
      {resource.data && (
        <Outlet context={{ students, jobs, applications, refresh: resource.refresh, resource }} />
      )}
    </>
  );
}

function DataTable({ headers, children, empty }) {
  return (
    <div className="card table-card">
      <div className="table-wrap" tabIndex={0}>
        <table>
          <thead>
            <tr>
              {headers.map((header) => (
                <th
                  key={header}
                  className={header === 'Action' || header === 'Actions' ? 'th-actions' : undefined}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
      {empty && <div className="empty">{empty}</div>}
    </div>
  );
}

function useTableFilters() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const status = params.get('status') || 'all';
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
  return { search, status, update, clear: () => setParams({}, { replace: true }) };
}
function TableToolbar({ filters, count, total, placeholder, statuses }) {
  return (
    <div className="table-toolbar">
      <div className="search-field">
        <Icon name="search" size={17} />
        <input
          type="search"
          aria-label={placeholder}
          placeholder={placeholder}
          value={filters.search}
          onChange={(event) => filters.update('search', event.target.value)}
        />
      </div>
      <select
        aria-label="Filter records by status"
        value={filters.status}
        onChange={(event) => filters.update('status', event.target.value)}
      >
        <option value="all">All statuses</option>
        {statuses.map(([value, label]) => (
          <option value={value} key={value}>
            {label}
          </option>
        ))}
      </select>
      <span className="table-result-count" aria-live="polite">
        {count} of {total} records
      </span>
      {(filters.search || filters.status !== 'all') && (
        <button type="button" className="text-button" onClick={filters.clear}>
          Clear filters
        </button>
      )}
    </div>
  );
}

export function AdminOverview() {
  const { students, jobs, applications, resource } = useOutletContext();
  const stats = [
    ['Registered Students', students.length, 'Total accounts', 'students', 'users'],
    [
      'Jobs Posted',
      jobs.filter((job) => isOpen(job)).length,
      'Active listings',
      'jobs',
      'briefcase',
    ],
    [
      'Companies',
      new Set(jobs.map((job) => job.company.trim().toLowerCase())).size,
      'Hiring partners',
      'companies',
      'building',
    ],
    ['Applications', applications.length, 'Total submissions', 'applications', 'applications'],
  ];
  const counts = students.reduce((result, student) => {
    const branch = normalizeBranch(student.branch);
    result[branch] = (result[branch] || 0) + 1;
    return result;
  }, {});
  return (
    <section className="section dashboard-view is-active">
      <SectionHeader
        title="Statistics Overview"
        eyebrow="THE BIG PICTURE"
        description="Real-time overview of students, active job listings, companies, and applications."
      >
        <RefreshButton resource={resource} />
      </SectionHeader>
      <div className="stats">
        {stats.map(([label, value, caption, color, icon]) => (
          <StatCard key={label} {...{ label, value, caption, color, icon }} />
        ))}
      </div>
      <div className="subsection">
        <div className="card table-card">
          <div className="card-header">
            <div>
              <h4 className="card-title">Branch-wise Student Distribution</h4>
              <p className="card-sub">Student breakdown and share across academic departments.</p>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Branch</th>
                  <th>Students</th>
                  <th>Share</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(counts)
                  .sort(([a], [b]) => a.localeCompare(b))
                  .map(([branch, count]) => {
                    const percentage = Math.round((count / students.length) * 100);
                    return (
                      <tr key={branch}>
                        <td className="cell-primary">{branch}</td>
                        <td className="cell-num">{count}</td>
                        <td>
                          <div className="branch-share">
                            <span className="branch-pct">{percentage}%</span>
                            <div className="bar-track">
                              <span className="bar-fill" style={{ width: `${percentage}%` }} />
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
          {!students.length && <div className="empty">No students registered yet.</div>}
        </div>
      </div>
    </section>
  );
}

export function AdminStudents() {
  const { students, refresh, resource } = useOutletContext();
  const filters = useTableFilters();
  const visible = students.filter(
    (student) =>
      [student.name, student.email, student.branch]
        .join(' ')
        .toLowerCase()
        .includes(filters.search.trim().toLowerCase()) &&
      (filters.status === 'all' ||
        (filters.status === 'blocked' && student.blocked) ||
        (filters.status === 'active' && !student.blocked)),
  );
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');
  async function toggle(student) {
    if (pending) return;
    setPending(student._id);
    setError('');
    try {
      await api(`/students/${student._id}/block`, {
        method: 'PUT',
        body: { blocked: !student.blocked },
      });
      refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setPending('');
    }
  }
  return (
    <section className="section dashboard-view">
      <SectionHeader
        title="Student Management"
        eyebrow="YOUR STUDENT COMMUNITY"
        description="Monitor student accounts, academic metrics, and portal access status."
      >
        <RefreshButton resource={resource} />
      </SectionHeader>
      <TableToolbar
        filters={filters}
        count={visible.length}
        total={students.length}
        placeholder="Search students by name, email, or branch"
        statuses={[
          ['active', 'Active'],
          ['blocked', 'Blocked'],
        ]}
      />
      <Message error={error} />
      <DataTable
        headers={['Name', 'Email', 'Branch', 'CGPA', 'Status', 'Action']}
        empty={
          !visible.length &&
          (students.length ? 'No students match these filters.' : 'No students registered yet.')
        }
      >
        {visible.map((student) => (
          <tr key={student._id} className={student.blocked ? 'row-blocked' : undefined}>
            <td className="cell-primary">{student.name}</td>
            <td className="cell-email">{student.email}</td>
            <td>{normalizeBranch(student.branch)}</td>
            <td className="cell-num">{student.cgpa}</td>
            <td>
              <StatusBadge status={student.blocked ? 'Blocked' : 'Active'} />
            </td>
            <td className="actions">
              <button
                type="button"
                className="btn btn-small btn-outline"
                disabled={Boolean(pending)}
                onClick={() => toggle(student)}
              >
                {pending === student._id ? 'Updating…' : student.blocked ? 'Unblock' : 'Block'}
              </button>
            </td>
          </tr>
        ))}
      </DataTable>
    </section>
  );
}

const EMPTY_JOB = {
  company: '',
  role: '',
  location: '',
  salary: '',
  minCGPA: '',
  deadline: '',
  branches: '',
  requiredSkills: '',
};
const JOB_FIELDS = [
  ['company', 'Company', 'text', 'e.g. Acme Corp'],
  ['role', 'Job Role', 'text', 'e.g. Software Engineer'],
  ['location', 'Location', 'text', 'e.g. Bengaluru / Hybrid'],
  ['salary', 'Salary / Package', 'text', 'e.g. 8 LPA'],
  ['minCGPA', 'Minimum CGPA', 'number', 'e.g. 7.0'],
  ['deadline', 'Application Deadline', 'date', ''],
  ['branches', 'Eligible Branches', 'text', 'CSE, ECE, IT'],
  ['requiredSkills', 'Required Skills', 'text', 'Java, DSA, SQL'],
];

export function AdminJobs() {
  const { jobs, refresh, resource } = useOutletContext();
  const filters = useTableFilters();
  const visible = jobs.filter(
    (job) =>
      [job.company, job.role, job.location, ...job.branches]
        .join(' ')
        .toLowerCase()
        .includes(filters.search.trim().toLowerCase()) &&
      (filters.status === 'all' ||
        (filters.status === 'open' && isOpen(job)) ||
        (filters.status === 'closed' && !isOpen(job))),
  );
  const [deleting, setDeleting] = useState(null);
  const [form, setForm] = useState(EMPTY_JOB);
  const [editing, setEditing] = useState('');
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState({});
  function reset() {
    setForm(EMPTY_JOB);
    setEditing('');
  }
  function edit(job) {
    setEditing(job._id);
    setMessage({});
    setForm({
      ...job,
      branches: job.branches.map(normalizeBranch).join(', '),
      requiredSkills: job.requiredSkills.join(', '),
      deadline: dateInputValue(job.deadline),
    });
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }
  async function save(event) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setMessage({});
    try {
      await api(`/jobs${editing ? `/${editing}` : ''}`, {
        method: editing ? 'PUT' : 'POST',
        body: {
          ...form,
          minCGPA: Number(form.minCGPA),
          branches: splitList(form.branches),
          requiredSkills: splitList(form.requiredSkills),
        },
      });
      setMessage({ success: editing ? 'Job updated successfully.' : 'Job added successfully.' });
      reset();
      refresh();
    } catch (error) {
      setMessage({ error: error.message });
    } finally {
      setPending(false);
    }
  }
  async function remove(job) {
    if (pending) return;
    setPending(true);
    setMessage({});
    try {
      await api(`/jobs/${job._id}`, { method: 'DELETE' });
      if (editing === job._id) reset();
      setDeleting(null);
      setMessage({ success: 'Job deleted successfully.' });
      refresh();
    } catch (error) {
      setMessage({ error: error.message });
    } finally {
      setPending(false);
    }
  }
  return (
    <section className="section dashboard-view">
      <SectionHeader
        title="Job Management"
        eyebrow="OPEN DOORS FOR YOUR STUDENTS"
        description="Create, update, and manage campus placement opportunities."
      >
        <RefreshButton resource={resource} />
      </SectionHeader>
      <div className="card job-form-card">
        <div className="form-card-header">
          <h4>{editing ? 'Edit Job' : 'Add New Job'}</h4>
          <p className="card-sub">
            Fill in role details, eligibility criteria, and application deadline.
          </p>
        </div>
        <form id="jobForm" onSubmit={save}>
          <div className="form-grid">
            {JOB_FIELDS.map(([name, label, type, placeholder]) => (
              <div
                className={`form-group${name === 'branches' || name === 'requiredSkills' ? ' form-span-half' : ''}`}
                key={name}
              >
                <label htmlFor={`job-${name}`}>{label}</label>
                <input
                  id={`job-${name}`}
                  name={name}
                  type={type}
                  placeholder={placeholder}
                  value={form[name]}
                  onChange={(event) =>
                    setForm((previous) => ({ ...previous, [name]: event.target.value }))
                  }
                  required={name !== 'requiredSkills'}
                  {...(type === 'number' ? { min: 0, max: 10, step: 0.01 } : {})}
                />
                {name === 'branches' && (
                  <span className="hint">
                    Separate branches with commas: CSE, ECE, ME, EE, Civil, IT.
                  </span>
                )}
                {name === 'requiredSkills' && (
                  <span className="hint">Separate skills with commas.</span>
                )}
              </div>
            ))}
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={pending}>
              {pending ? 'Saving…' : editing ? 'Save Changes' : 'Add Job'}
            </button>
            {editing && (
              <button
                type="button"
                className="btn btn-outline"
                disabled={pending}
                onClick={() => {
                  reset();
                  setMessage({});
                }}
              >
                Cancel Edit
              </button>
            )}
          </div>
          <Message {...message} />
        </form>
      </div>
      <div className="job-table-card">
        <div className="section-title-row">
          <h3>Posted opportunities</h3>
          <span className="muted-copy">{jobs.length} total listings</span>
        </div>
        <TableToolbar
          filters={filters}
          count={visible.length}
          total={jobs.length}
          placeholder="Search jobs by company, role, or location"
          statuses={[
            ['open', 'Open'],
            ['closed', 'Closed'],
          ]}
        />
        <DataTable
          headers={[
            'Company',
            'Role',
            'Location',
            'Salary',
            'Min. CGPA',
            'Branches',
            'Deadline',
            'Actions',
          ]}
          empty={
            !visible.length &&
            (jobs.length ? 'No jobs match these filters.' : 'No jobs posted yet.')
          }
        >
          {visible.map((job) => (
            <tr key={job._id}>
              <td className="cell-primary">{job.company}</td>
              <td>{job.role}</td>
              <td>{job.location}</td>
              <td className="cell-num">{job.salary}</td>
              <td className="cell-num">{job.minCGPA}</td>
              <td>
                <div className="tag-list">
                  {job.branches.map((branch) => (
                    <span className="tag" key={branch}>
                      {normalizeBranch(branch)}
                    </span>
                  ))}
                </div>
              </td>
              <td className="cell-num">{formatDate(job.deadline)}</td>
              <td className="actions">
                <button
                  type="button"
                  className="btn btn-small btn-outline"
                  disabled={pending}
                  onClick={() => edit(job)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-small btn-outline job-delete-btn"
                  disabled={pending}
                  onClick={() => {
                    setDeleting(job);
                    setMessage({});
                  }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </DataTable>
      </div>
      {deleting && (
        <ConfirmDialog
          title="Delete this opportunity?"
          confirmLabel="Delete job"
          busy={pending}
          onClose={() => setDeleting(null)}
          onConfirm={() => remove(deleting)}
        >
          <p>
            <strong>{deleting.company}</strong> — {deleting.role}
          </p>
          <p>
            Students will no longer be able to apply. Existing applications and their history will
            be retained.
          </p>
          <Message error={message.error} />
        </ConfirmDialog>
      )}
    </section>
  );
}

function ApplicationRow({ application, refresh }) {
  const [status, setStatus] = useState(application.status);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  async function update() {
    if (pending || status === application.status) return;
    setPending(true);
    setError('');
    try {
      await api(`/applications/${application._id}`, { method: 'PUT', body: { status } });
      refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }
  return (
    <tr>
      <td className="cell-email">{application.studentEmail}</td>
      <td className="cell-primary">{application.company}</td>
      <td>{application.role}</td>
      <td className="cell-num">{formatDate(application.appliedAt)}</td>
      <td>
        <StatusBadge status={application.status} />
      </td>
      <td>
        <div className="application-actions">
          <select
            className="application-status"
            aria-label={`Status for ${application.studentEmail} at ${application.company}`}
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            disabled={pending}
          >
            {STATUSES.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-small"
            onClick={update}
            disabled={pending || status === application.status}
          >
            {pending ? 'Updating…' : 'Update'}
          </button>
        </div>
        <Message error={error} />
      </td>
    </tr>
  );
}

export function AdminApplications() {
  const { applications, refresh, resource } = useOutletContext();
  const filters = useTableFilters();
  const visible = applications.filter(
    (application) =>
      [application.studentEmail, application.company, application.role]
        .join(' ')
        .toLowerCase()
        .includes(filters.search.trim().toLowerCase()) &&
      (filters.status === 'all' || application.status === filters.status),
  );
  return (
    <section className="section dashboard-view">
      <SectionHeader
        title="Application Management"
        eyebrow="KEEP EVERY CANDIDATE MOVING"
        description="Review candidate submissions and update hiring stage decisions."
      >
        <RefreshButton resource={resource} />
      </SectionHeader>
      <TableToolbar
        filters={filters}
        count={visible.length}
        total={applications.length}
        placeholder="Search applications by student, company, or role"
        statuses={STATUSES.map((value) => [value, value])}
      />
      <DataTable
        headers={[
          'Student Email',
          'Company',
          'Job Role',
          'Application Date',
          'Current Status',
          'Update Status',
        ]}
        empty={
          !visible.length &&
          (applications.length ? 'No applications match these filters.' : 'No applications found.')
        }
      >
        {visible.map((application) => (
          <ApplicationRow
            key={`${application._id}-${application.status}`}
            application={application}
            refresh={refresh}
          />
        ))}
      </DataTable>
    </section>
  );
}
