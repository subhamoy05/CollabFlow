import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { GlobalSearchModal } from './GlobalSearchModal';
import { QuickTaskModal } from '../tasks/QuickTaskModal';

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickTaskOpen, setQuickTaskOpen] = useState(false);
  const [taskRevision, setTaskRevision] = useState(0);
  const openQuickTask = () => setQuickTaskOpen(true);

  // Global Cmd+K / Ctrl+K keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="workspace-shell relative min-h-screen flex">
      <a href="#workspace-content" className="workspace-skip">Skip to content</a>

      {/* Sidebar navigation */}
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
          collapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        <Topbar
          setMobileOpen={setMobileOpen}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenQuickTask={openQuickTask}
        />

        <main id="workspace-content" tabIndex={-1} className="workspace-content flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <Outlet context={{ openQuickTask, taskRevision }} />
        </main>
      </div>

      {/* Quick Task Modal */}
      <QuickTaskModal
        isOpen={quickTaskOpen}
        onClose={() => setQuickTaskOpen(false)}
        onTaskCreated={() => setTaskRevision((revision) => revision + 1)}
      />

      {/* Global Search Modal */}
      {searchOpen && <GlobalSearchModal
        isOpen={searchOpen}
        onCreateTask={openQuickTask}
        onClose={() => setSearchOpen(false)}
      />}

    </div>
  );
}
