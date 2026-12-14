const studentPaths = new Set([
  '/student/dashboard',
  '/student/jobs',
  '/student/applications',
  '/student/profile',
]);
const adminPaths = new Set(['/admin', '/admin/students', '/admin/jobs', '/admin/applications']);

export function destinationFor(role, from) {
  const fallback = role === 'admin' ? '/admin' : '/student/dashboard';
  if (typeof from !== 'string' || !from.startsWith('/') || from.startsWith('//')) return fallback;
  try {
    const target = new URL(from, 'https://placementhub.local');
    const allowed = role === 'admin' ? adminPaths : studentPaths;
    return target.origin === 'https://placementhub.local' && allowed.has(target.pathname)
      ? target.pathname + target.search + target.hash
      : fallback;
  } catch {
    return fallback;
  }
}

