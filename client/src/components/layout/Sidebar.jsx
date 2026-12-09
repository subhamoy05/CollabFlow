import React, { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CheckSquare,
  FolderKanban,
  Calendar,
  Inbox,
  MessageSquare,
  Zap,
  BarChart3,
  ShieldCheck,
  Settings,
  ChevronDown,
  Plus,
  ChevronsLeft,
  ChevronsRight,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useOrganization } from '../../context/OrganizationContext';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Button } from '../common/Button';

export function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { user, isAdmin } = useAuth();
  const { organizations, currentOrg, switchOrg, createOrg } = useOrganization();
  const [orgDropdownOpen, setOrgDropdownOpen] = useState(false);
  const [createOrgModalOpen, setCreateOrgModalOpen] = useState(false);
  const [newOrgName, setNewOrgName] = useState('');
  const [newOrgDesc, setNewOrgDesc] = useState('');
  const [creatingOrg, setCreatingOrg] = useState(false);
  const [createError, setCreateError] = useState('');

  useEffect(() => {
    const closeNavigation = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        setOrgDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', closeNavigation);
    return () => window.removeEventListener('keydown', closeNavigation);
  }, [setMobileOpen]);

  const handleCreateOrg = async (e) => {
    e.preventDefault();
    if (!newOrgName.trim()) return;
    try {
      setCreatingOrg(true);
      setCreateError('');
      await createOrg({ name: newOrgName, description: newOrgDesc });
      setNewOrgName('');
      setNewOrgDesc('');
      setCreateOrgModalOpen(false);
      setOrgDropdownOpen(false);
    } catch (err) {
      setCreateError(err.response?.data?.error?.message || 'Could not create the workspace. Try again.');
    } finally {
      setCreatingOrg(false);
    }
  };

  const navItems = [
    { label: 'Overview', path: '/app/dashboard', icon: LayoutDashboard },
    { label: 'Daily Flow', path: '/app/daily', icon: Zap },
    { label: 'My Tasks', path: '/app/tasks', icon: CheckSquare },
    { label: 'Projects', path: '/app/projects', icon: FolderKanban },
    { label: 'Inbox', path: '/app/notifications', icon: Inbox },
    { label: 'Calendar', path: '/app/calendar', icon: Calendar },
    { label: 'Messages', path: '/app/chat', icon: MessageSquare },
    { label: 'Sprints', path: '/app/sprints', icon: Zap },
    { label: 'Analytics', path: '/app/reports', icon: BarChart3 }
  ];

  if (isAdmin) {
    navItems.push({ label: 'Admin Dashboard', path: '/app/admin', icon: ShieldCheck, admin: true });
  }

  navItems.push({ label: 'Settings', path: '/app/settings', icon: Settings });

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        id="workspace-navigation"
        className={`workspace-sidebar fixed top-0 bottom-0 left-0 z-40 flex flex-col transition-all duration-300 ${
          collapsed ? 'w-20' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : 'invisible -translate-x-full lg:visible lg:translate-x-0'}`}
      >
        {/* Brand header */}
        <div className={`flex items-center justify-between h-16 border-b ${collapsed ? "px-2" : "px-4"}`}>
          <Link to="/app/dashboard" aria-label="CollabFlow home" onClick={() => setMobileOpen(false)} className="workspace-brand">

            <div className="workspace-logo">
              <img src="/logo.svg" alt="" width="34" height="34" />
            </div>
            {!collapsed && (
              <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                CollabFlow
              </span>
            )}
          </Link>
          <button type="button" aria-label="Close navigation" onClick={() => setMobileOpen(false)} className="workspace-icon-button lg:hidden"><X size={18} /></button>
          <button
            type="button"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          >
            {collapsed ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Workspace selector */}
        <div className="p-3 border-b border-slate-200/90 dark:border-white/10 relative">
          <button
            type="button"
            aria-label="Switch workspace"
            aria-expanded={orgDropdownOpen}
            onClick={() => setOrgDropdownOpen(!orgDropdownOpen)}
            className={`workspace-switcher w-full flex items-center justify-between p-2 text-left ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-7 h-7 rounded-lg bg-[var(--workspace-accent)] flex items-center justify-center text-white font-bold text-xs flex-shrink-0 shadow-sm shadow-[#A31C1B]/40">
                {currentOrg?.name ? currentOrg.name.charAt(0).toUpperCase() : 'W'}
              </div>
              {!collapsed && (
                <div className="overflow-hidden">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {currentOrg?.name || 'My Workspace'}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate capitalize">
                    {currentOrg?.userRole || 'Workspace'}
                  </div>
                </div>
              )}
            </div>
            {!collapsed && <ChevronDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 ml-1" />}
          </button>

          {/* Org Dropdown */}
          {orgDropdownOpen && (
            <div className="absolute left-3 min-w-[215px] top-full z-50 mt-1 bg-white dark:bg-[#171717] border border-slate-200 dark:border-white/15 rounded-xl shadow-2xl py-1 text-slate-700 dark:text-slate-200 backdrop-blur-xl">
              <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-400">
                Workspaces
              </div>
              {organizations.map((org) => (
                <button
                  key={org._id}
                  onClick={() => {
                    switchOrg(org._id);
                    setOrgDropdownOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left hover:bg-slate-100 dark:hover:bg-white/10 transition-colors ${
                    currentOrg?._id === org._id ? 'text-[var(--workspace-accent-text)] font-semibold bg-[var(--workspace-accent)]/10 dark:bg-[var(--workspace-accent)]/15' : ''
                  }`}
                >
                  <span className="truncate">{org.name}</span>
                  <span className="text-[10px] text-slate-400 uppercase">{org.userRole}</span>
                </button>
              ))}
              <div className="border-t border-slate-200 dark:border-white/10 my-1" />
              <button
                type="button"
                onClick={() => {
                  setOrgDropdownOpen(false);
                  setCreateOrgModalOpen(true);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[var(--workspace-accent-text)] dark:text-rose-400 hover:text-rose-500 hover:bg-slate-50 dark:hover:bg-white/10 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-[var(--workspace-accent-text)]" />
                <span>Create Workspace</span>
              </button>
            </div>
          )}
        </div>

        {/* Navigation list */}
        <nav aria-label="Workspace" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {!collapsed && <p className="workspace-nav-label">Workspace</p>}
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `workspace-nav-link ${isActive ? 'is-active' : ''} ${collapsed ? 'justify-center px-0' : ''}`
                }
                aria-label={item.label}
                title={collapsed ? item.label : undefined}
              >
                <Icon className="w-4 h-4 flex-shrink-0 transition-transform duration-200 group-hover:scale-110" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* User Mini Profile in Sidebar Footer */}
        <div className="p-3 border-t border-slate-200/90 dark:border-white/10">
          <Link
            to="/app/settings"
            aria-label="Profile settings"
            onClick={() => setMobileOpen(false)}
            className={`workspace-profile flex items-center gap-3 p-2 ${collapsed ? 'justify-center' : ''}`}
          >
            <div className="w-8 h-8 rounded-full bg-[var(--workspace-accent)]/15 dark:bg-[var(--workspace-accent)]/20 text-[var(--workspace-accent-text)] dark:text-rose-300 border border-[var(--workspace-accent)]/40 flex items-center justify-center font-bold text-xs flex-shrink-0">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            {!collapsed && (
              <div className="overflow-hidden flex-1">
                <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">{user?.name}</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{user?.role}</div>
              </div>
            )}
          </Link>
        </div>
      </aside>

      {/* Modal: Create Workspace */}
      <Modal
        isOpen={createOrgModalOpen}
        onClose={() => setCreateOrgModalOpen(false)}
        title="Create New Workspace"
        description="A workspace allows you to organize projects and collaborate with team members."
      >
        <form onSubmit={handleCreateOrg} className="space-y-4">
          {createError && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{createError}</p>}
          <Input
            label="Workspace Name"
            placeholder="e.g. Acme Corp, Design Team"
            value={newOrgName}
            onChange={(e) => setNewOrgName(e.target.value)}
            required
            autoFocus
          />
          <Input
            label="Description (Optional)"
            placeholder="What does your team work on?"
            value={newOrgDesc}
            onChange={(e) => setNewOrgDesc(e.target.value)}
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setCreateOrgModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              loading={creatingOrg}
              disabled={!newOrgName.trim()}
            >
              Create Workspace
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
