import React from 'react';
import { Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export function AuthLayout({ title, description, children }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="product-site auth-page">
      <header className="auth-nav">
        <Link to="/" className="workspace-brand"><span className="workspace-logo"><img src="/logo.svg" width="34" height="34" alt="" /></span> CollabFlow</Link>
        <button type="button" onClick={toggleTheme} className="workspace-icon-button" aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>{isDark ? <Sun size={18} /> : <Moon size={18} />}</button>
      </header>
      <div className="auth-split">
      <aside className="auth-editorial" aria-label="CollabFlow"><img src="/logo.svg" width="46" height="46" alt="" /><strong>{title === 'Create your account' ? 'Start with one idea.' : 'Find your flow.'}</strong><p>From first idea to final delivery.</p></aside>
      <main className="workspace-panel auth-card">
        <h1>{title}</h1>
        <p className="auth-description">{description}</p>
        {children}
      </main>
      </div>
    </div>
  );
}
