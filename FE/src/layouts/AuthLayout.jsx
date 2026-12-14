import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon.jsx';
import { Brand } from './PortalLayout.jsx';

export default function AuthLayout({ children, register = false }) {
  return (
    <div className="public-page auth-page experience-auth">
      <div className={`auth-layout${register ? ' auth-layout--register' : ''}`}>
        <aside className="auth-story" aria-label="About your placement workspace">
          <Brand />
          <div className="auth-story-content">
            <span className="eyebrow">YOUR NEXT CHAPTER</span>
            <h2>A clearer path from campus to career.</h2>
            <p>
              Your profile, opportunities, and application progress. One place to keep moving
              forward.
            </p>
            <ol className="auth-journey">
              {[
                ['user', 'Make it yours', 'Build a profile with your academics and skills.'],
                ['briefcase', 'Find your fit', 'See the roles you are eligible to apply for.'],
                [
                  'check',
                  'Follow your progress',
                  'Keep track of every application and hiring stage.',
                ],
              ].map(([icon, title, description]) => (
                <li key={title}>
                  <span className="journey-icon">
                    <Icon name={icon} />
                  </span>
                  <div>
                    <strong>{title}</strong>
                    <p>{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <Link to="/" className="auth-back">
            <Icon name="arrowLeft" size={16} /> Back to PlacementHub
          </Link>
        </aside>
        <main className="auth-content" id="main-content" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
