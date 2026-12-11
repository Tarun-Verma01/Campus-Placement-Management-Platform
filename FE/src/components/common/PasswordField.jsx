import { useState } from 'react';
import Icon from './Icon.jsx';

export default function PasswordField({
  label = 'Password',
  hint,
  className = 'auth-input',
  ...props
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="form-group">
      <label htmlFor={props.id}>{label}</label>
      <div className="password-field">
        <input
          {...props}
          className={className}
          type={visible ? 'text' : 'password'}
          aria-describedby={hint ? `${props.id}-hint` : undefined}
        />
        <button
          type="button"
          className="password-toggle"
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          aria-pressed={visible}
          onClick={() => setVisible((previous) => !previous)}
        >
          <Icon name={visible ? 'eyeOff' : 'eye'} size={18} />
        </button>
      </div>
      {hint && (
        <span className="field-hint" id={`${props.id}-hint`}>
          {hint}
        </span>
      )}
    </div>
  );
}
