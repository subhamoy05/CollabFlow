import React, { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Activity, ArrowDownRight, ArrowRight, CalendarDays, CircleCheck, Clock3, FolderKanban, ListTodo, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { reportService } from '../../services/reportService';
import { projectService } from '../../services/projectService';
import { taskService } from '../../services/taskService';
import { Badge } from '../../components/common/Badge';

const dateFormat = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
const dueFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });

export function DashboardPage() {
  const { user } = useAuth();
  const { openQuickTask, taskRevision } = useOutletContext();
  const [data, setData] = useState(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      reportService.getOverview(),
      taskService.getTasks({ assignee: 'me', limit: 6, sort: 'dueDate' }),
      projectService.getProjects({ limit: 4, sort: '-updatedAt' })
    ]).then(([report, tasks, projects]) => {
      if (active) setData({ report, tasks, projects });
    });
    return () => { active = false; };
  }, [retry, taskRevision]);

  const report = data?.report.value?.data;
  const tasks = data?.tasks.value?.data ?? [];
  const projects = data?.projects.value?.data ?? [];
  const metrics = report?.metrics;
  const cards = [
    { label: 'Assigned to me', count: data?.tasks.value?.meta?.total ?? data?.tasks.value?.data?.length, icon: ListTodo, tone: 'purple', to: '/app/tasks' },
    { label: 'In progress', count: metrics?.inProgressTasks, icon: Activity, tone: 'blue', to: '/app/reports' },
    { label: 'Completed', count: metrics?.completedTasks, icon: CircleCheck, tone: 'green', to: '/app/reports' },
    { label: 'Overdue', count: metrics?.overdueTasks, icon: Clock3, tone: 'orange', to: '/app/reports' }
  ];
  const hasError = data && Object.values(data).some((result) => result.status === 'rejected');
  const firstName = user?.name?.trim().split(/\s+/)[0];

  return (
    <div className="overview" aria-busy={!data}>
      <div className="overview-heading">
        <div>
          <p className="overview-date"><CalendarDays size={15} />{dateFormat.format(new Date())}</p>
          <h1>Workspace overview</h1>
          <p>Your tasks, projects, and team progress in one place.</p>
        </div>
        <button className="workspace-button" onClick={openQuickTask}><Plus size={17} /> New task</button>
      </div>

      <section className="overview-hero">
        <div className="overview-hero-content">
          <h2>{firstName ? `Welcome back, ${firstName}.` : 'Welcome back.'}</h2>
          <p>Review what’s on your list and see how your team’s work is moving.</p>
          <Link to="/app/tasks">Open my tasks <ArrowRight size={16} /></Link>
        </div>
        <div className="overview-art" aria-hidden="true">
          <div className="overview-art-grid" />
          <div className="overview-orbit overview-orbit-outer" />
          <div className="overview-orbit overview-orbit-inner" />
          <div className="overview-art-tile"><FolderKanban size={36} strokeWidth={1.4} /></div>
          <div className="overview-art-check"><CircleCheck size={22} /></div>
        </div>
      </section>

      {hasError && (
        <div className="overview-error" role="status">
          Some workspace data couldn’t load.
          <button type="button" onClick={() => setRetry((attempt) => attempt + 1)}>Try again</button>
        </div>
      )}

      <section className="overview-metrics" aria-label="Task summary">
        {cards.map(({ label, count, icon: Icon, tone, to }) => (
          <Link to={to} className="overview-metric workspace-panel" key={label}>
            <span className={`overview-icon tone-${tone}`}><Icon size={19} /></span>
            <ArrowDownRight size={16} className="overview-metric-arrow" aria-hidden="true" />
            <span className="overview-metric-label">{label}</span>
            <strong>{count ?? '—'}</strong>
          </Link>
        ))}
      </section>

      <div className="overview-columns">
        <div className="overview-stack">
          <section className="workspace-panel overview-section">
            <div className="overview-section-heading">
              <div><h2>My tasks</h2><p>Work assigned to you</p></div>
              <Link to="/app/tasks">View all <ArrowRight size={15} /></Link>
            </div>
            {tasks.length ? (
              <ul className="overview-list">
                {tasks.map((task) => {
                  const projectId = task.project?._id || task.project;
                  const dueDate = task.dueDate ? new Date(task.dueDate) : null;
                  const overdue = dueDate && dueDate < new Date() && task.status !== 'Done';
                  return (
                    <li key={task._id}>
                      <Link className="overview-task" to={projectId ? `/app/projects/${projectId}/board?task=${task._id}` : '/app/tasks'}>
                        <span className="overview-task-icon"><ListTodo size={17} /></span>
                        <span className="overview-row-title"><strong>{task.title}</strong><small>{[task.key, task.project?.title].filter(Boolean).join(' · ')}</small></span>
                        {dueDate && <time dateTime={task.dueDate} className={overdue ? 'overview-overdue' : ''}>{dueFormat.format(dueDate)}{overdue && ' · Overdue'}</time>}
                        <Badge size="xs">{task.status}</Badge>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : <p className="overview-empty">{!data ? 'Loading tasks…' : data.tasks.status === 'rejected' ? 'Tasks are unavailable.' : 'No tasks assigned to you yet.'}</p>}
          </section>

          <section className="workspace-panel overview-section">
            <div className="overview-section-heading">
              <div><h2>Task breakdown</h2><p>{metrics ? `${metrics.completionRate}% of team tasks complete` : 'Team tasks by status'}</p></div>
              <Link to="/app/reports">Reports <ArrowRight size={15} /></Link>
            </div>
            {metrics?.totalTasks > 0 ? (
              <ul className="overview-breakdown">
                {report.byStatus.map(({ status, count }) => (
                  <li key={status}>
                    <span>{status}</span>
                    <progress value={count} max={metrics.totalTasks} aria-label={status} />
                    <strong>{count}</strong>
                  </li>
                ))}
              </ul>
            ) : <p className="overview-empty">{!data ? 'Loading progress…' : data.report.status === 'rejected' ? 'Progress is unavailable.' : 'Task activity will appear here.'}</p>}
          </section>
        </div>

        <div className="overview-stack">
          <section className="workspace-panel overview-section">
            <div className="overview-section-heading">
              <div><h2>Recent projects</h2><p>Recently updated boards</p></div>
              <Link to="/app/projects">View all <ArrowRight size={15} /></Link>
            </div>
            {projects.length ? (
              <ul className="overview-list">
                {projects.map((project) => (
                  <li key={project._id}>
                    <Link className="overview-project" to={`/app/projects/${project._id}/board`}>
                      <span className="overview-project-title"><span className="overview-icon tone-purple"><FolderKanban size={17} /></span><strong>{project.title}</strong><Badge size="xs">{project.status}</Badge></span>
                      <progress value={project.taskStats?.progress ?? 0} max={100} aria-label={`${project.title} completion`} />
                      <span className="overview-project-meta"><span>{project.taskStats?.totalTasks ?? 0} tasks</span><span>{project.taskStats?.progress ?? 0}% complete</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="overview-empty">{!data ? 'Loading projects…' : data.projects.status === 'rejected' ? 'Projects are unavailable.' : 'No projects yet.'}</p>}
          </section>

          <Link to="/app/calendar" className="workspace-panel overview-calendar">
            <span className="overview-icon tone-blue"><CalendarDays size={19} /></span>
            <span><strong>Deadline calendar</strong><small>See upcoming due dates</small></span>
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </div>
  );
}
