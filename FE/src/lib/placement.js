export const BRANCHES = ['CSE', 'ECE', 'ME', 'EE', 'Civil', 'IT'];
export const STATUSES = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];
export const CAMPUS_TIMEZONE = 'Asia/Kolkata';

export function normalizeBranch(value) {
  const branch = String(value || '')
    .trim()
    .toUpperCase();
  return { EEE: 'EE', CE: 'Civil', CIVIL: 'Civil' }[branch] || branch;
}

export function isOpen(job, now = Date.now()) {
  return new Date(job.deadline).getTime() >= now;
}

export function isEligible(student, job) {
  return (
    Number.isFinite(Number(student.cgpa)) &&
    Number(student.cgpa) >= Number(job.minCGPA) &&
    (job.branches || []).some(
      (branch) => normalizeBranch(branch) === normalizeBranch(student.branch),
    )
  );
}

export function skillMatch(student, job) {
  const normalize = (value) =>
    String(value)
      .trim()
      .toLowerCase()
      .replace(/^data structures(?: and algorithms)?$/, 'dsa');
  const required = [...new Set((job.requiredSkills || []).map(normalize).filter(Boolean))];
  const skills = new Set((student.skills || []).map(normalize));
  return required.length
    ? Math.round((required.filter((skill) => skills.has(skill)).length / required.length) * 100)
    : 100;
}

export function formatDate(value) {
  const date = new Date(value);
  return value && Number.isFinite(date.getTime())
    ? date.toLocaleDateString('en-IN', { timeZone: CAMPUS_TIMEZONE })
    : '—';
}

export function dateInputValue(value) {
  const date = new Date(value);
  if (!value || !Number.isFinite(date.getTime())) return '';
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: CAMPUS_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function splitList(value) {
  return [
    ...new Set(
      value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
}

export function filterJobs(
  jobs,
  student,
  appliedIds,
  { search = '', status = 'all', location = '', sort = 'recommended' } = {},
) {
  const query = search.trim().toLowerCase();
  const matching = jobs.filter((job) => {
    const applied = appliedIds.has(String(job._id));
    const open = isOpen(job);
    const eligible = isEligible(student, job);
    if (
      query &&
      ![job.company, job.role, job.location, ...(job.requiredSkills || [])]
        .join(' ')
        .toLowerCase()
        .includes(query)
    )
      return false;
    if (location && job.location !== location) return false;
    if (
      (status === 'open' && !open) ||
      (status === 'closed' && open) ||
      (status === 'applied' && !applied) ||
      (status === 'eligible' && (!open || !eligible))
    )
      return false;
    return true;
  });
  return matching.sort((a, b) => {
    if (sort === 'company') return (a.company || '').localeCompare(b.company || '');
    if (sort === 'match') return skillMatch(student, b) - skillMatch(student, a);
    if (sort === 'recommended') {
      const rank = (job) =>
        Number(isOpen(job)) * 4 +
        Number(isEligible(student, job)) * 2 -
        Number(appliedIds.has(String(job._id)));
      const difference = rank(b) - rank(a);
      if (difference) return difference;
    }
    return new Date(a.deadline) - new Date(b.deadline);
  });
}

export function profileProgress(user) {
  const checks = [
    ['Personal details', Boolean(user.name?.trim() && user.email)],
    [
      'Academic details',
      Boolean(user.branch) &&
        Number.isFinite(Number(user.cgpa)) &&
        user.cgpa !== null &&
        user.cgpa !== '',
    ],
    ['Skills', Boolean(user.skills?.length)],
  ];
  const complete = checks.filter(([, done]) => done).length;
  return {
    checks,
    complete,
    total: checks.length,
    percent: Math.round((complete / checks.length) * 100),
  };
}
