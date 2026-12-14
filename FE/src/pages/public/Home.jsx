import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useEscape } from '../../hooks/index.js';
import { useAuth } from '../../context/AuthContext.js';
import Icon from '../../components/common/Icon.jsx';

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { session } = useAuth();
  const jobsPath = session?.role === 'admin' ? '/admin/jobs' : '/student/jobs';
  const homePath = session?.role === 'admin' ? '/admin' : '/student/dashboard';
  useEscape(() => setMenuOpen(false));
  return (
    <div className="public-page">
      <header className="site-header">
        <nav className="navbar container">
          <a href="#hero" className="brand">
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
            <span>
              placement<span className="brand-accent">hub</span>
            </span>
          </a>

          <button
            type="button"
            className="nav-toggle"
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span className="hamburger"></span>
          </button>

          <ul className={`nav-links${menuOpen ? ' show' : ''}`} onClick={() => setMenuOpen(false)}>
            <li>
              <a href="#features" data-scroll="true">
                Features
              </a>
            </li>
            <li>
              <a href="#how" data-scroll="true">
                How It Works
              </a>
            </li>
            <li>
              <a href="#about" data-scroll="true">
                About
              </a>
            </li>
          </ul>

          <div className="nav-cta">
            <Link to={session ? homePath : '/login'} className="btn btn-outline" id="loginBtn">
              {session ? 'Open workspace' : 'Log in'}
            </Link>
          </div>
        </nav>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section id="hero" className="hero">
          <div className="container hero-inner">
            <div className="hero-content">
              <span className="hero-badge">
                <span className="hero-badge-dot" />
                Your next chapter, organized
              </span>
              <h1>Your campus placement journey starts here.</h1>
              <p className="lead">
                Discover placement opportunities, apply with confidence, track your applications,
                and stay on top of deadlines — all in one place.
              </p>

              <div className="hero-actions">
                <Link to={jobsPath} className="btn btn-primary btn-lg">
                  {session?.role === 'admin' ? 'Manage opportunities' : 'Explore Jobs'}{' '}
                  <Icon name="arrowRight" size={18} />
                </Link>
                <Link
                  to={session ? homePath : '/register'}
                  state={{ from: jobsPath }}
                  className="btn btn-secondary btn-lg"
                >
                  {session ? 'Your dashboard' : 'Get Started'}
                </Link>
              </div>
              <div className="hero-assurance">
                <span>
                  <Icon name="check" size={16} /> Eligibility that makes sense
                </span>
                <span>
                  <Icon name="check" size={16} /> Every application in one place
                </span>
              </div>
            </div>

            <div className="hero-visual" aria-hidden="true">
              <div className="card-visual">
                <div className="preview-header">
                  <div className="preview-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  <span className="preview-label">PlacementHub Portal</span>
                </div>
                <div className="preview-metrics">
                  <div className="preview-metric">
                    <span>Eligibility Check</span>
                    <strong>Instant Match</strong>
                  </div>
                  <div className="preview-metric">
                    <span>Application Status</span>
                    <strong>Stay up to date</strong>
                  </div>
                </div>
                <div className="preview-rows">
                  <div className="preview-row">
                    <span>Branch &amp; CGPA Screening</span>
                    <span className="badge badge-active">Eligible</span>
                  </div>
                  <div className="preview-row">
                    <span>Campus Drive Tracking</span>
                    <span className="badge badge-shortlisted">Shortlisted</span>
                  </div>
                  <div className="preview-row">
                    <span>Offer Stage Updates</span>
                    <span className="badge badge-applied">Applied</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="section">
          <div className="container">
            <h2 className="section-title">Features</h2>
            <p className="section-sub">
              Tools and features that help students navigate the placement journey.
            </p>

            <div className="features-grid">
              <article className="feature-card">
                <div className="feature-icon" aria-hidden="true">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                  </svg>
                </div>
                <h3>Discover Opportunities</h3>
                <p>
                  Search by company or skill, compare roles, and check eligibility against your
                  academic profile.
                </p>
              </article>

              <article className="feature-card">
                <div className="feature-icon" aria-hidden="true">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" x2="8" y1="13" y2="13" />
                    <line x1="16" x2="8" y1="17" y2="17" />
                  </svg>
                </div>
                <h3>Track Applications</h3>
                <p>
                  Maintain a neat view of your submitted applications, statuses and hiring stages —
                  all in one place.
                </p>
              </article>

              <article className="feature-card">
                <div className="feature-icon" aria-hidden="true">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </div>
                <h3>Build Your Profile</h3>
                <p>
                  Keep your academic details and skills current to see relevant eligibility and
                  skill matches.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section id="how" className="section light">
          <div className="container">
            <h2 className="section-title">How it works</h2>
            <p className="section-sub">A simple workflow to get you from discovery to placement.</p>

            <div className="steps">
              <div className="step">
                <div className="step-marker">1</div>
                <h4>Discover</h4>
                <p>Find roles that fit your profile and interests.</p>
              </div>

              <div className="step">
                <div className="step-marker">2</div>
                <h4>Apply</h4>
                <p>Submit applications with your campus profile and track responses.</p>
              </div>

              <div className="step">
                <div className="step-marker">3</div>
                <h4>Track</h4>
                <p>Monitor application progress and hiring stages in one place.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="section">
          <div className="container">
            <h2 className="section-title">About placementhub</h2>
            <p className="section-sub">
              placementhub is designed to simplify the campus placement process for students by
              aggregating opportunities, streamlining applications, and providing tools to track
              progress — all with a clean and modern interface.
            </p>
          </div>
        </section>

        <section id="final-cta" className="final-cta">
          <div className="container">
            <div className="final-cta-card">
              <h3>Ready to explore placement opportunities?</h3>
              <p>
                {session
                  ? 'Return to your workspace and take the next step in your placement journey.'
                  : 'Sign in or create your campus placement profile to get started.'}
              </p>
              <Link to={jobsPath} className="btn btn-primary btn-lg">
                Start Exploring <Icon name="arrowRight" size={18} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            © <span id="year">{new Date().getFullYear()}</span> placementhub
          </div>
          <div className="footer-links">
            <a href="#about" data-scroll="true">
              About
            </a>
            <Link to="/privacy">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
