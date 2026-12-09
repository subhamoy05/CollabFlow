import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, FolderKanban, CheckSquare, Users, X } from 'lucide-react';
import api from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { Avatar } from '../common/Avatar';

export function GlobalSearchModal({ isOpen, onClose, onCreateTask }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ projects: [], tasks: [], members: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const navigate = useNavigate();
  const { toggleTheme } = useTheme();
  const panelRef = useRef(null);
  const queryRef = useRef(null);

  function handleNavigation(event) {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    const choices = [...panelRef.current.querySelectorAll('[data-command]')];
    if (!choices.length) return;
    event.preventDefault();
    const index = choices.indexOf(document.activeElement);
    if (event.key === 'ArrowUp' && index <= 0) queryRef.current.focus();
    else choices[Math.max(0, Math.min(choices.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1)))].focus();
  }
  const searchTerm = query.trim();

  useEffect(() => {
    if (!isOpen || !searchTerm) return;
    const request = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await api.get('/search', {
          params: { q: searchTerm },
          signal: request.signal
        });
        if (!request.signal.aborted && response.data?.data) setResults(response.data.data);
      } catch {
        if (!request.signal.aborted) setError(true);
      } finally {
        if (!request.signal.aborted) setLoading(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [isOpen, searchTerm]);

  const handleQueryChange = (event) => {
    const value = event.target.value;
    if (value.trim() === query.trim()) {
      setQuery(value);
      return;
    }
    setQuery(value);
    setError(false);
    setLoading(Boolean(value.trim()));
    setResults({ projects: [], tasks: [], members: [] });
  };

  const handleSelect = (url) => {
    onClose();
    navigate(url);
  };

  const hasResults =
    results.projects.length > 0 || results.tasks.length > 0 || results.members.length > 0;

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-2xl" showClose={false}>
      <div className="-mx-6 -my-5" ref={panelRef} onKeyDown={handleNavigation}>
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-[var(--workspace-border)]">
          <Search className="w-5 h-5 text-[var(--workspace-accent-text)] mr-3 flex-shrink-0" />
          <input
            aria-label="Search projects, tasks, or members"
            ref={queryRef}
            type="search"
            placeholder="Search projects, tasks, or members (e.g. CF-1, Kanban, Sarah)..."
            value={query}
            onChange={handleQueryChange}
            data-dialog-focus=""
            className="w-full bg-transparent text-sm text-[var(--workspace-text)] placeholder:text-[var(--workspace-muted)] focus:outline-none"
          />
          <button type="button" className="workspace-icon-button" aria-label="Close search" onClick={onClose}><X size={18} /></button>
        </div>

        {/* Results Body */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
          {loading && (
            <div className="py-8 text-center text-xs text-[var(--workspace-muted)]">Searching workspace...</div>
          )}

          {error && <p role="alert" className="p-4 text-sm">Search is unavailable. Change your query to try again.</p>}

          {!loading && !error && query.trim() && !hasResults && (
            <div className="py-8 text-center text-xs text-[var(--workspace-muted)]">
              No matching results found for "{query}".
            </div>
          )}

          {!searchTerm && (
            <div className="flow-rows" aria-label="Quick commands">
              {[
                ['Create a task', () => { onClose(); onCreateTask(); }],
                ['Create a project', () => handleSelect('/app/projects?new=1')],
                ['Go to Daily Flow', () => handleSelect('/app/daily')],
                ['Go to Overview', () => handleSelect('/app/dashboard')],
                ['Go to Inbox', () => handleSelect('/app/notifications')],
                ['Open settings', () => handleSelect('/app/settings')],
                ['Switch theme', () => { toggleTheme(); onClose(); }]
              ].map(([label, action]) => <button key={label} type="button" data-command="" className="workspace-search-result w-full py-2.5 px-3 text-left text-sm" onClick={action}>{label}</button>)}
            </div>
          )}

          {/* Projects Results */}
          {results.projects.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--workspace-muted)] mb-2 px-2">
                <FolderKanban className="w-3.5 h-3.5" />
                <span>Projects</span>
              </div>
              <div className="space-y-1">
                {results.projects.map((proj) => (
                  <button
                    type="button"
                    key={proj._id}
                    data-command=""
                    onClick={() => handleSelect(`/app/projects/${proj._id}/board`)}
                    className="workspace-search-result flex w-full items-center justify-between gap-2 p-2.5 rounded-lg text-left transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-white font-bold text-xs shadow-xs"
                        style={{ backgroundColor: proj.color || '#A31C1B' }}
                      >
                        {proj.key}
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {proj.title}
                        </div>
                        <div className="text-[11px] text-[var(--workspace-muted)]">{proj.key}</div>
                      </div>
                    </div>
                    <Badge size="xs">{proj.status}</Badge>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tasks Results */}
          {results.tasks.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--workspace-muted)] mb-2 px-2">
                <CheckSquare className="w-3.5 h-3.5" />
                <span>Tasks</span>
              </div>
              <div className="space-y-1">
                {results.tasks.map((task) => (
                  <button
                    type="button"
                    key={task._id}
                    data-command=""
                    onClick={() =>
                      handleSelect(`/app/projects/${task.project?._id || task.project}/board?task=${task._id}`)
                    }
                    className="workspace-search-result flex w-full items-center justify-between gap-2 p-2.5 rounded-lg text-left transition-colors"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <span className="font-mono text-xs font-semibold text-rose-400 flex-shrink-0">
                        {task.key}
                      </span>
                      <span className="text-xs text-slate-800 dark:text-slate-200 truncate">
                        {task.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge size="xs">{task.status}</Badge>
                      <Badge size="xs">{task.priority}</Badge>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Members Results */}
          {results.members.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--workspace-muted)] mb-2 px-2">
                <Users className="w-3.5 h-3.5" />
                <span>Team Members</span>
              </div>
              <div className="space-y-1">
                {results.members.map((mem) => (
                  <div
                    key={mem._id}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar user={mem} size="sm" />
                      <div>
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {mem.name}
                        </div>
                        <div className="text-[11px] text-[var(--workspace-muted)]">{mem.email}</div>
                      </div>
                    </div>
                    <Badge size="xs">{mem.role}</Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
