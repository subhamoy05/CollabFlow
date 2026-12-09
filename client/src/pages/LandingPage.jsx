import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, CalendarDays, Columns3, MessageSquare, Menu, Moon, Pause, Play, Plus, Sun, X, Zap } from 'lucide-react';
import { WorkflowDemo } from '../components/WorkflowDemo';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import '../styles/landing.css';

const features = [
  { icon: Columns3, title: 'Project boards', description: 'Make ownership and status visible on a shared Kanban board.', view: 'Board' },
  { icon: MessageSquare, title: 'Team conversations', description: 'Discuss decisions in project chat and keep feedback on the task.' },
  { icon: CalendarDays, title: 'Deadline calendar', description: 'See what’s due across projects and plan the week ahead.', view: 'Calendar' },
  { icon: Zap, title: 'Sprint planning', description: 'Set a goal, agree on the work, and see what’s ready for review.', view: 'Sprint' },
  { icon: BarChart3, title: 'Progress reports', description: 'See what’s complete, what’s overdue, and where work is building up.' }
];

const questions = [
  ['How do I organize work for multiple teams?', 'Create a workspace for each team or group of projects. Use the workspace switcher to move between workspaces you belong to.'],
  ['Can I keep a project private?', 'You can mark a project private when creating it. Project roles control what members can do within a project.'],
  ['Can I export task reports?', 'Yes. In Reports, you can export task data as a CSV.']
];

const story = [
  ['Create a project', 'Give the work a name and put the first deliverables on the board.'],
  ['Give the task an owner', 'Assign a teammate so everyone knows who can move the work forward.'],
  ['Move the work', 'Drag the task into progress. The shared board reflects its new status.'],
  ['Keep the conversation close', 'Review feedback appears with the task so the next person has context.'],
  ['Close the task', 'Mark the deliverable done when the team signs off.'],
  ['See progress update', 'Completion is calculated from the tasks on the board.']
];

const teams = {
  Software: ['Engineering sprint', 'Plan a release around review, testing, and delivery.'],
  Agencies: ['Creative campaign', 'Keep client feedback and asset approvals beside the work.'],
  Startups: ['Product launch', 'Coordinate the launch checklist across a small team.'],
  Marketing: ['Campaign calendar', 'Track briefs, production, and publication deadlines.'],
  Students: ['Group assignment', 'Divide responsibilities and see what still needs review.'],
  Business: ['Operations rollout', 'Coordinate tasks and handoffs across departments.']
};

export function LandingPage() {
  const { isAuthenticated } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [view, setView] = useState('Board');
  const [menuOpen, setMenuOpen] = useState(false);
  const [stripPlaying, setStripPlaying] = useState(true);
  const [team, setTeam] = useState('Software');
  const [storyStep, setStoryStep] = useState(null);
  const storyRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!window.IntersectionObserver) return;
    const observer = new window.IntersectionObserver((entries) => {
      const active = entries.find((entry) => entry.isIntersecting);
      if (active) setStoryStep(Number(active.target.dataset.step));
    }, { rootMargin: '-38% 0px -38% 0px' });
    storyRef.current?.querySelectorAll('[data-step]').forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const menu = menuRef.current;
    if (menuOpen && menu?.showModal) menu.showModal();
    else if (menu?.open) menu.close();
  }, [menuOpen]);
  const entry = isAuthenticated ? '/app/dashboard' : '/register';

  return (
    <div className="editorial">
      <a className="workspace-skip" href="#product-content">Skip to content</a>
      <header className="editorial-header">
        <div className="editorial-wrap editorial-masthead">
          <Link to="/" className="editorial-brand"><img src="/logo.svg" width="26" height="26" alt="" />CollabFlow<span aria-hidden="true">.</span></Link>
          <nav aria-label="Product" className="editorial-nav">
            <a href="#console">Product</a><a href="#solutions">Solutions</a><a href="#skills">Features</a><a href="#about">About</a>
          </nav>
          <div className="editorial-account">
            <button type="button" className="editorial-theme" onClick={toggleTheme} aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
              {isDark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
            </button>
            <Link to={isAuthenticated ? entry : '/login'}>{isAuthenticated ? 'Workspace' : 'Login'} <ArrowUpRight size={14} aria-hidden="true" /></Link>
            <Link to={entry} className="masthead-start">Get Started</Link>
            <button type="button" className="editorial-menu-toggle" aria-expanded={menuOpen} aria-label="Open menu" onClick={() => setMenuOpen(true)}><Menu size={21} /></button>
          </div>
        </div>
      </header>
      <dialog ref={menuRef} className="editorial-menu" aria-label="Site navigation" onCancel={() => setMenuOpen(false)}>
        <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}><X size={24} /></button>
        <nav aria-label="Mobile product">
          {[['Product', '#console'], ['Solutions', '#solutions'], ['Features', '#skills'], ['About', '#about']].map(([label, href]) =>
            <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}<ArrowUpRight size={20} /></a>
          )}
          <Link to={isAuthenticated ? entry : '/login'} onClick={() => setMenuOpen(false)}>{isAuthenticated ? 'Workspace' : 'Login'}</Link>
          <Link to={entry} onClick={() => setMenuOpen(false)}>Get Started</Link>
        </nav>
      </dialog>

      <main id="product-content" className="editorial-wrap" tabIndex={-1}>
        <section className="editorial-hero" id="hero" aria-labelledby="hero-title">
          <div className="editorial-intro">
            <p className="editorial-kicker"><span aria-hidden="true" /> Project management</p>
            <h1 id="hero-title" aria-label="Good work. Great teams. One flow.">
              <span className="editorial-mask"><span>Good work.</span></span>{' '}
              <span className="editorial-mask"><span>Great teams.</span></span>{' '}
              <span className="editorial-mask editorial-period"><span>One flow.</span></span>
            </h1>
            <p className="editorial-summary">Bring your people, projects and ideas into one connected workspace.</p>
            <div className="editorial-actions">
              <Link className="editorial-primary" to={entry}>Open your workspace <ArrowUpRight size={16} aria-hidden="true" /></Link>
              <a className="editorial-text-link" href="#console">Explore the product <ArrowDownRight size={15} aria-hidden="true" /></a>
            </div>
          </div>
          <figure className="editorial-photo">
            <img src="/team-work.webp" srcSet="/team-work-small.webp 720w, /team-work.webp 1400w" sizes="(max-width: 800px) 92vw, 52vw" alt="A team works together around a shared table with laptops and notebooks" width="1400" height="933" fetchPriority="high" />
            <figcaption><span className="workflow-signal" /> Real-time collaboration <span>Work in motion</span></figcaption>
          </figure>
        </section>

        <div className="editorial-strip">
          <div className={stripPlaying ? 'strip-playing' : ''}><span>Plan</span><span>Collaborate</span><span>Track</span><span>Deliver</span></div>
          <button type="button" aria-label={stripPlaying ? 'Pause workflow strip' : 'Play workflow strip'} onClick={() => setStripPlaying((playing) => !playing)}>{stripPlaying ? <Pause size={16} /> : <Play size={16} />}</button>
        </div>

        <section className="editorial-story" aria-labelledby="story-title">
          <header><p className="editorial-kicker"><span aria-hidden="true" /> Product walkthrough</p><h2 id="story-title">Work without friction.</h2></header>
          <div className="editorial-story-layout">
            <WorkflowDemo view={view} setView={setView} storyStep={storyStep} projectName={teams[team][0]} />
            <ol ref={storyRef} className="editorial-story-steps">
              {story.map(([title, copy], index) => <li key={title} data-step={index}><span>{String(index + 1).padStart(2, '0')}</span><h3>{title}</h3><p>{copy}</p></li>)}
            </ol>
          </div>
        </section>

        <section id="solutions" className="editorial-section editorial-solutions">
          <div className="editorial-section-intro"><p className="editorial-kicker"><span aria-hidden="true" /> Solutions</p><h2>Different teams. Shared direction.</h2></div>
          <div>
            <div className="team-picker" role="group" aria-label="Team type">
              {Object.keys(teams).map((name) => <button key={name} type="button" aria-pressed={team === name} onClick={() => setTeam(name)}>{name}</button>)}
            </div>
            <h3>{teams[team][0]}</h3><p>{teams[team][1]}</p><a className="editorial-text-link" href="#console" onClick={() => setView('Board')}>Preview this workspace <ArrowUpRight size={15} /></a>
          </div>
        </section>

        <section id="skills" className="editorial-section editorial-workflow" aria-labelledby="workflow-title">
          <div className="editorial-section-intro">
            <p className="editorial-kicker"><span aria-hidden="true" /> The workflow</p>
            <h2 id="workflow-title">Keep the work<br /> in view.</h2>
            <p>See what changed, who owns it, and what’s due next across the tools your team uses every day.</p>
          </div>
          <ul className="editorial-feature-list">
            {features.map(({ icon: Icon, title, description, view: featureView }) => (
              <li key={title}>
                <Icon size={21} strokeWidth={1.65} aria-hidden="true" />
                <div><h3>{title}</h3><p>{description}</p></div>
                {featureView && <a href="#console" className="editorial-feature-link" onClick={() => setView(featureView)} aria-label={`Preview ${title.toLowerCase()}`}><ArrowUpRight size={19} aria-hidden="true" /></a>}
              </li>
            ))}
          </ul>
        </section>

        <section id="faq" className="editorial-section editorial-faq" aria-labelledby="faq-title">
          <div className="editorial-section-intro"><h2 id="faq-title">Questions, answered.</h2></div>
          <div className="editorial-questions">
            {questions.map(([question, answer]) => (
              <details key={question}><summary>{question}<Plus size={17} aria-hidden="true" /></summary><p>{answer}</p></details>
            ))}
          </div>
        </section>

        <section id="about" className="editorial-section editorial-about">
          <div className="editorial-section-intro"><p className="editorial-kicker"><span aria-hidden="true" /> About CollabFlow</p><h2>Work in motion.</h2></div>
          <div><p>CollabFlow brings project boards, conversations, and planning into one workspace. Private projects use role-based access. Passwords are hashed and session refresh uses HTTP-only cookies.</p><a href="#faq" className="editorial-text-link">Read the FAQ <ArrowDownRight size={15} /></a></div>
        </section>

        <section className="editorial-close">
          <h2>Great things happen<br /> when teams flow.</h2>
          <Link to={entry} className="editorial-primary">Get Started <ArrowRight size={16} aria-hidden="true" /></Link>
        </section>
      </main>

      <footer className="editorial-wrap editorial-footer">
        <Link to="/" className="editorial-brand"><img src="/logo.svg" width="24" height="24" alt="" />CollabFlow<span aria-hidden="true">.</span></Link>
        <a href="#hero">Back to top <ArrowUpRight size={14} aria-hidden="true" /></a>
      </footer>
    </div>
  );
}
