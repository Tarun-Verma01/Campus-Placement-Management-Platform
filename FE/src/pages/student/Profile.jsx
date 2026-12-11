import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/common/Icon.jsx';
import { useAuth } from '../../context/AuthContext.js';
import { api } from '../../services/api.js';
import { BRANCHES, normalizeBranch, splitList } from '../../lib/placement.js';
import { Message, SectionHeader } from '../../components/common/UI.jsx';

export default function Profile() {
  const { session, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState({});
  const user = session.user;
  async function save(event) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    setPending(true);
    setMessage({});
    try {
      const result = await api(`/students/${user._id}/profile`, {
        method: 'PUT',
        body: {
          name: data.get('name').trim(),
          branch: data.get('branch'),
          cgpa: Number(data.get('cgpa')),
          skills: splitList(data.get('skills')),
        },
      });
      updateUser(result.student);
      setEditing(false);
      setMessage({ success: 'Profile updated successfully.' });
    } catch (error) {
      setMessage({ error: error.message });
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <div className="profile-intro">
        <span className="profile-avatar">
          {user.name
            ?.split(' ')
            .map((part) => part[0])
            .slice(0, 2)
            .join('')
            .toUpperCase()}
        </span>
        <div>
          <span className="eyebrow">YOUR CAMPUS IDENTITY</span>
          <h2>{user.name}</h2>
          <p>{user.email}</p>
        </div>
        <Link to="/student/jobs?status=eligible" className="btn btn-outline">
          See matching roles <Icon name="arrowRight" size={15} />
        </Link>
      </div>
      <SectionHeader
        title="Personal & Academic Details"
        description="Manage your personal details, academic metrics, and listed skills."
      />
      <section className="card profile-card">
        {editing ? (
          <form className="edit-grid" onSubmit={save}>
            <div className="form-group">
              <label htmlFor="editName">Name</label>
              <input
                type="text"
                id="editName"
                name="name"
                defaultValue={user.name}
                autoFocus
                autoComplete="name"
                maxLength={100}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="editEmail">Email</label>
              <input
                type="email"
                id="editEmail"
                className="input-readonly"
                value={user.email}
                readOnly
                title="Email cannot be changed"
              />
            </div>
            <div className="form-group">
              <label htmlFor="editBranch">Branch</label>
              <select
                id="editBranch"
                name="branch"
                defaultValue={normalizeBranch(user.branch)}
                required
              >
                {BRANCHES.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="editCgpa">CGPA</label>
              <input
                type="number"
                id="editCgpa"
                name="cgpa"
                defaultValue={user.cgpa}
                min="0"
                max="10"
                step="0.01"
                required
              />
            </div>
            <div className="form-group edit-full">
              <label htmlFor="editSkills">Skills</label>
              <input
                type="text"
                id="editSkills"
                name="skills"
                defaultValue={user.skills.join(', ')}
                placeholder="e.g. JavaScript, Python, SQL"
                aria-describedby="skills-help"
              />
              <span className="field-hint" id="skills-help">
                Separate your skills with commas. These are used to calculate your skill matches.
              </span>
            </div>
            <div className="edit-actions">
              <button type="submit" className="btn btn-primary" disabled={pending}>
                {pending ? 'Saving…' : 'Save Changes'}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                disabled={pending}
                onClick={() => {
                  setEditing(false);
                  setMessage({});
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="profile-info">
            {[
              ['Name', user.name],
              ['Email', user.email],
              ['Branch', normalizeBranch(user.branch)],
              ['CGPA', user.cgpa],
              ['Skills', user.skills.join(', ') || '—'],
            ].map(([label, value]) => (
              <div
                className={`profile-field${label === 'Skills' ? ' profile-skills' : ''}`}
                key={label}
              >
                <span className="profile-label">{label}</span>
                <span className="profile-value">{value}</span>
              </div>
            ))}
            <div className="profile-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEditing(true);
                  setMessage({});
                }}
              >
                Edit Profile
              </button>
            </div>
          </div>
        )}
        <Message {...message} />
      </section>
    </>
  );
}
