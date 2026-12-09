import { Eye, EyeOff } from 'lucide-react';
import React, { forwardRef, useId, useState } from 'react';

export const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    icon: Icon,
    type = 'text',
    className = '',
    containerClassName = '',
    id,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const inputId = id || generatedId;
  const messageId = `${inputId}-message`;

  return (
    <div className={`w-full ${containerClassName}`}>
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold text-[var(--workspace-text)] mb-1.5 select-none">
          {label}
        </label>
      )}
      <div className="relative rounded-lg">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--workspace-muted)]">
            <Icon className="w-4 h-4 transition-colors" />
          </div>
        )}
        <input
          ref={ref}
          id={inputId}
          type={type === 'password' && passwordVisible ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || helperText ? messageId : undefined}
          className={`block w-full rounded-lg min-h-[42px] text-sm bg-[var(--workspace-panel)] border transition-all duration-200 ${
            error
              ? 'border-rose-600 focus:border-rose-600'
              : 'border-[var(--workspace-border)] focus:border-[var(--workspace-accent)]'
          } ${Icon ? 'pl-9' : 'pl-3.5'} ${type === 'password' ? 'pr-12' : 'pr-3.5'} py-2 text-[var(--workspace-text)] placeholder:text-[var(--workspace-muted)] focus:outline-none ${className}`}
          {...props}
        />
        {type === 'password' && <button type="button" className="absolute inset-y-0 right-0 w-11 grid place-items-center" aria-label={passwordVisible ? 'Hide password' : 'Show password'} onClick={() => setPasswordVisible(!passwordVisible)}>{passwordVisible ? <EyeOff size={17} /> : <Eye size={17} />}</button>}
      </div>
      {error && <p id={messageId} role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400 animate-slide-down">{error}</p>}
      {helperText && !error && <p id={messageId} className="mt-1 text-xs text-slate-500 dark:text-[var(--workspace-muted)]">{helperText}</p>}
    </div>
  );
});
