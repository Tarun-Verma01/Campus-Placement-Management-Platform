import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../../services/api.js';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import PasswordField from '../../components/common/PasswordField.jsx';
import { useAuth } from '../../context/AuthContext.js';
import { Message } from '../../components/common/UI.jsx';

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const { session } = useAuth();
  const [branch, setBranch] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const skillGroup = branch === 'IT' ? 'CSE' : branch;
  if (session)
    return <Navigate to={session.role === 'admin' ? '/admin' : '/student/dashboard'} replace />;
  async function handleSubmit(event) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    if (data.get('password') !== data.get('confirmPassword')) {
      setError('Password and Confirm Password do not match.');
      return;
    }
    setPending(true);
    setError('');
    try {
      await api('/students/register', {
        method: 'POST',
        body: {
          name: data.get('name').trim(),
          email: data.get('email').trim().toLowerCase(),
          password: data.get('password'),
          branch,
          cgpa: Number(data.get('cgpa')),
          skills: [
            ...data.getAll('skills'),
            ...data
              .get('otherSkill')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
          ],
        },
      });
      navigate('/login', {
        replace: true,
        state: {
          message: 'Registration successful. Sign in to continue.',
          from: location.state?.from,
        },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }
  return (
    <AuthLayout register>
      <div className="auth-card register-card">
        <div className="auth-header">
          <Link to="/" className="auth-brand">
            <span className="brand-mark" aria-hidden="true">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
              </svg>
            </span>
            <div>
              placement<span>hub</span>
            </div>
          </Link>
          <h1 className="auth-title">Create your account</h1>
          <p className="auth-subtitle">Build your campus placement profile</p>
        </div>

        <form id="registrationForm" className="auth-form" onSubmit={handleSubmit}>
          <h3 className="auth-section-title">Personal Information</h3>
          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                name="name"
                maxLength={100}
                autoComplete="name"
                className="auth-input"
                placeholder="e.g. Aarav Sharma"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                autoComplete="email"
                className="auth-input"
                placeholder="e.g. aarav@college.edu"
                required
              />
            </div>
          </div>

          <div className="form-row-2">
            <PasswordField
              id="password"
              name="password"
              placeholder="Create a password"
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              hint="Use at least 8 characters."
              required
            />
            <PasswordField
              label="Confirm Password"
              id="confirmPassword"
              name="confirmPassword"
              placeholder="Re-enter password"
              autoComplete="new-password"
              required
            />
          </div>

          <h3 className="auth-section-title">Academic Information</h3>
          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="branch">Branch</label>
              <select
                id="branch"
                name="branch"
                value={branch}
                onChange={(event) => setBranch(event.target.value)}
                className="auth-input"
                required
              >
                <option value="">Select branch</option>
                <option value="CSE">CSE</option>
                <option value="ECE">ECE</option>
                <option value="ME">ME</option>
                <option value="EE">EE</option>
                <option value="Civil">Civil</option>
                <option value="IT">IT</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="cgpa">CGPA</label>
              <input
                type="number"
                id="cgpa"
                name="cgpa"
                className="auth-input"
                step="0.01"
                min="0"
                max="10"
                placeholder="e.g. 8.50"
                required
              />
            </div>
          </div>

          <h3 className="auth-section-title">Skills</h3>

          <div
            id="skillsCSE"
            className="skills-group"
            style={{ display: skillGroup === 'CSE' ? 'block' : 'none' }}
          >
            <strong>CSE Skills</strong>
            <div className="skills-grid">
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'CSE'}
                  value="JavaScript"
                />{' '}
                <span>JavaScript</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'CSE'}
                  value="Python"
                />{' '}
                <span>Python</span>
              </label>
              <label className="skill-chip">
                <input type="checkbox" name="skills" disabled={skillGroup !== 'CSE'} value="Java" />{' '}
                <span>Java</span>
              </label>
              <label className="skill-chip">
                <input type="checkbox" name="skills" disabled={skillGroup !== 'CSE'} value="C++" />{' '}
                <span>C++</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'CSE'}
                  value="React"
                />{' '}
                <span>React</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'CSE'}
                  value="Node.js"
                />{' '}
                <span>Node.js</span>
              </label>
              <label className="skill-chip">
                <input type="checkbox" name="skills" disabled={skillGroup !== 'CSE'} value="SQL" />{' '}
                <span>SQL</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'CSE'}
                  value="Machine Learning"
                />{' '}
                <span>Machine Learning</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'CSE'}
                  value="Data Structures"
                />{' '}
                <span>DSA</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'CSE'}
                  value="HTML/CSS"
                />{' '}
                <span>HTML/CSS</span>
              </label>
            </div>
          </div>

          <div
            id="skillsECE"
            className="skills-group"
            style={{ display: skillGroup === 'ECE' ? 'block' : 'none' }}
          >
            <strong>ECE Skills</strong>
            <div className="skills-grid">
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'ECE'}
                  value="Embedded Systems"
                />{' '}
                <span>Embedded Systems</span>
              </label>
              <label className="skill-chip">
                <input type="checkbox" name="skills" disabled={skillGroup !== 'ECE'} value="VLSI" />{' '}
                <span>VLSI</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'ECE'}
                  value="Circuit Design"
                />{' '}
                <span>Circuit Design</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'ECE'}
                  value="MATLAB"
                />{' '}
                <span>MATLAB</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'ECE'}
                  value="Microcontrollers"
                />{' '}
                <span>Microcontrollers</span>
              </label>
              <label className="skill-chip">
                <input type="checkbox" name="skills" disabled={skillGroup !== 'ECE'} value="IoT" />{' '}
                <span>IoT</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'ECE'}
                  value="Communication Systems"
                />{' '}
                <span>Communication Systems</span>
              </label>
            </div>
          </div>

          <div
            id="skillsEE"
            className="skills-group"
            style={{ display: skillGroup === 'EE' ? 'block' : 'none' }}
          >
            <strong>EE Skills</strong>
            <div className="skills-grid">
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'EE'}
                  value="Power Systems"
                />{' '}
                <span>Power Systems</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'EE'}
                  value="Circuit Analysis"
                />{' '}
                <span>Circuit Analysis</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'EE'}
                  value="MATLAB"
                />{' '}
                <span>MATLAB</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'EE'}
                  value="PLC Programming"
                />{' '}
                <span>PLC Programming</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'EE'}
                  value="Electrical Machines"
                />{' '}
                <span>Electrical Machines</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'EE'}
                  value="Control Systems"
                />{' '}
                <span>Control Systems</span>
              </label>
            </div>
          </div>

          <div
            id="skillsME"
            className="skills-group"
            style={{ display: skillGroup === 'ME' ? 'block' : 'none' }}
          >
            <strong>ME Skills</strong>
            <div className="skills-grid">
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'ME'}
                  value="AutoCAD"
                />{' '}
                <span>AutoCAD</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'ME'}
                  value="SolidWorks"
                />{' '}
                <span>SolidWorks</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'ME'}
                  value="Thermodynamics"
                />{' '}
                <span>Thermodynamics</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'ME'}
                  value="CAD/CAM"
                />{' '}
                <span>CAD/CAM</span>
              </label>
              <label className="skill-chip">
                <input type="checkbox" name="skills" disabled={skillGroup !== 'ME'} value="ANSYS" />{' '}
                <span>ANSYS</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'ME'}
                  value="Manufacturing Processes"
                />{' '}
                <span>Manufacturing Processes</span>
              </label>
            </div>
          </div>

          <div
            id="skillsCivil"
            className="skills-group"
            style={{ display: skillGroup === 'Civil' ? 'block' : 'none' }}
          >
            <strong>Civil Skills</strong>
            <div className="skills-grid">
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'Civil'}
                  value="AutoCAD"
                />{' '}
                <span>AutoCAD</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'Civil'}
                  value="Structural Analysis"
                />{' '}
                <span>Structural Analysis</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'Civil'}
                  value="STAAD Pro"
                />{' '}
                <span>STAAD Pro</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'Civil'}
                  value="Surveying"
                />{' '}
                <span>Surveying</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'Civil'}
                  value="Construction Management"
                />{' '}
                <span>Construction Management</span>
              </label>
              <label className="skill-chip">
                <input
                  type="checkbox"
                  name="skills"
                  disabled={skillGroup !== 'Civil'}
                  value="Revit"
                />{' '}
                <span>Revit</span>
              </label>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="otherSkill">Other skill (optional)</label>
            <input
              type="text"
              id="otherSkill"
              name="otherSkill"
              className="auth-input"
              placeholder="e.g. Docker, Figma"
            />
          </div>

          <Message error={error} />
          <button type="submit" id="registerBtn" className="auth-btn" disabled={pending}>
            {pending ? 'Creating account…' : 'Register'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" state={{ from: location.state?.from }}>
            Login
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
