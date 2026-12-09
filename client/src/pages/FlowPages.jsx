import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarDays, Clock3, GitBranch } from 'lucide-react';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Spinner } from '../components/common/Spinner';
import { useAuth } from '../context/AuthContext';
import { projectService } from '../services/projectService';
import { taskService } from '../services/taskService';

const dateFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
const timeFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

function useResults(load, id) {
  const [result, setResult] = useState({});
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!id) return;
    let active = true;
    setResult({ loading: true });
    load(id).then(({ data }) => { if (active) setResult({ data }); },
      () => { if (active) setResult({ error: true }); });
    return () => { active = false; };
  }, [load, id, retry]);
  return { ...result, retry: () => setRetry((count) => count + 1) };
}

function FlowHeading({ title, description }) {
  return <header className="flow-heading"><h1>{title}</h1><p>{description}</p></header>;
}

function ResultsState({ result, empty = 'Nothing to show yet.', children }) {
  if (result.loading) return <div className="flow-state" role="status"><Spinner /></div>;
  if (result.error) return <div className="flow-state" role="alert">Couldn’t load this view. <Button variant="secondary" onClick={result.retry}>Try again</Button></div>;
  if (!result.data?.length) return <p className="flow-state">{empty}</p>;
  return children;
}

function taskLink(task) {
  return `/app/projects/${task.project?._id || task.project}/board?task=${task._id}`;
}

function TaskRows({ tasks, renderAction }) {
  return <ul className="flow-rows">{tasks.map((task) => <li key={task._id}>
    <Link to={taskLink(task)}><small>{task.key}</small><strong>{task.title}</strong></Link>
    {task.dueDate && <time dateTime={task.dueDate}>{dateFormat.format(new Date(task.dueDate))}</time>}
    <Badge>{task.status}</Badge>{renderAction?.(task)}
  </li>)}</ul>;
}

const personalTasks = () => taskService.getTasks({ assignee: 'me', sort: 'dueDate', limit: 200 });
const projectTasks = (id) => taskService.getTasks({ projectId: id, limit: 200, sort: 'dueDate' });

export function DailyFlowPage() {
  const { user } = useAuth();
  const result = useResults(personalTasks, user?._id);
  const storageKey = `collabflow.priorities.${user?._id}.${new Date().toDateString()}`;
  const [picked, setPicked] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKey)) || []; } catch { return []; }
  });
  const [focus, setFocus] = useState(false);
  const [deadline, setDeadline] = useState(null);
  const [remaining, setRemaining] = useState(25 * 60);

  useEffect(() => {
    if (!deadline) return;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(seconds);
      if (!seconds) setDeadline(null);
    };
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [deadline]);

  function togglePriority(id) {
    const next = picked.includes(id) ? picked.filter((item) => item !== id) : [...picked, id].slice(0, 3);
    setPicked(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
  }

  const tasks = result.data ?? [];
  const today = new Date().toDateString();
  const dueToday = tasks.filter((task) => task.status !== 'Done' && task.dueDate && new Date(task.dueDate).toDateString() === today);
  const completed = tasks.filter((task) => task.completedAt && new Date(task.completedAt).toDateString() === today);
  const upcoming = tasks.filter((task) => task.status !== 'Done' && task.dueDate && new Date(task.dueDate).toDateString() !== today);
  const priorities = tasks.filter((task) => picked.includes(task._id));
  const renderPriority = (task) => <button type="button" aria-pressed={picked.includes(task._id)} disabled={picked.length >= 3 && !picked.includes(task._id)} onClick={() => togglePriority(task._id)}>{picked.includes(task._id) ? 'Remove priority' : 'Prioritize'}</button>;

  return <div className="flow-page"><FlowHeading title="Daily Flow" description="Choose up to three priorities and make time for the work that matters." />
    <section className="flow-focus workspace-panel" aria-label="Focus timer">
      <Clock3 size={21} /><div><strong>Focus session</strong><p>{focus ? 'Only your priorities are shown below.' : 'A 25-minute block for one task.'}</p></div>
      <span className="flow-clock" aria-label="Time remaining">{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2,'0')}</span>
      <Button onClick={() => { setRemaining(1500); setDeadline(deadline ? null : Date.now() + 1500000); }}>{deadline ? 'End session' : 'Start session'}</Button>
      <Button variant="secondary" aria-pressed={focus} onClick={() => setFocus(!focus)}>{focus ? 'Show all tasks' : 'Focus mode'}</Button>
    </section>
    <ResultsState result={result} empty="No tasks have been assigned to you.">
      <section className="workspace-panel flow-section"><h2>Your priorities <small>{picked.length}/3</small></h2>{priorities.length ? <TaskRows tasks={priorities} renderAction={renderPriority} /> : <p className="flow-state">Choose a task below to make it a priority.</p>}</section>
      {!focus && <>
        <section className="workspace-panel flow-section"><h2>Due today</h2>{dueToday.length ? <TaskRows tasks={dueToday} renderAction={renderPriority} /> : <p className="flow-state">Nothing due today.</p>}</section>
        <section className="workspace-panel flow-section"><h2>Other deadlines</h2>{upcoming.length ? <TaskRows tasks={upcoming} renderAction={renderPriority} /> : <p className="flow-state">No other deadlines.</p>}</section>
        <section className="workspace-panel flow-section"><h2>Completed today <small>{completed.length}</small></h2>{completed.length ? <TaskRows tasks={completed} /> : <p className="flow-state">Completed work will appear here.</p>}</section>
      </>}
    </ResultsState>
  </div>;
}

export function ProjectReplayPage() {
  const { projectId } = useParams();
  const result = useResults(projectService.getActivity, projectId);
  const [position, setPosition] = useState(0);
  const history = [...(result.data ?? [])].reverse();
  const index = Math.min(position, Math.max(0, history.length - 1));
  const selected = history[index];
  return <div className="flow-page"><Link to={`/app/projects/${projectId}/board`} className="flow-back">← Project board</Link><FlowHeading title="Project Replay" description="Browse the recorded activity for this project." />
    <ResultsState result={result} empty="There are no recorded events for this project yet.">
      <section className="workspace-panel flow-section">
        <h2>Event {index + 1} of {history.length}</h2>
        <label className="flow-replay-slider">Move through project history <input type="range" min="0" max={Math.max(0, history.length - 1)} value={index} onChange={(event) => setPosition(Number(event.target.value))} /></label>
        {selected && <div className="flow-event" aria-live="polite"><time dateTime={selected.createdAt}>{timeFormat.format(new Date(selected.createdAt))}</time><strong>{selected.details || selected.action.replaceAll('_',' ')}</strong><p>{selected.actor?.name || 'Former teammate'}</p></div>}
        <ol className="flow-rows">{history.map((event, eventIndex) => <li key={event._id}><button type="button" aria-current={index === eventIndex ? 'step' : undefined} onClick={() => setPosition(eventIndex)}>{event.details || event.action.replaceAll('_',' ')}</button><time dateTime={event.createdAt}>{dateFormat.format(new Date(event.createdAt))}</time></li>)}</ol>
      </section>
    </ResultsState>
  </div>;
}

export function FlowMapPage() {
  const { projectId } = useParams();
  const result = useResults(projectTasks, projectId);
  const [assignee, setAssignee] = useState('');
  const [view, setView] = useState('map');
  const [zoom, setZoom] = useState(100);
  const allTasks = result.data ?? [];
  const members = [...new Map(allTasks.filter((task) => task.assignee).map((task) => [task.assignee._id, task.assignee.name]))];
  const tasks = assignee ? allTasks.filter((task) => task.assignee?._id === assignee) : allTasks;
  const project = allTasks[0]?.project?.title || 'Project';
  return <div className="flow-page"><Link to={`/app/projects/${projectId}/board`} className="flow-back">← Project board</Link><FlowHeading title="Flow Map" description="Explore the tasks and owners connected to this project." />
    <div className="flow-tools"><label>Assignee <select value={assignee} onChange={(event) => setAssignee(event.target.value)}><option value="">Everyone</option>{members.map(([id,name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      <Button variant="secondary" aria-pressed={view === 'list'} onClick={() => setView(view === 'map' ? 'list' : 'map')}>{view === 'map' ? 'List view' : 'Map view'}</Button>
      {view === 'map' && <label>Zoom <input type="range" min="80" max="150" value={zoom} onChange={(event) => setZoom(event.target.value)} /></label>}
    </div>
    <ResultsState result={result} empty="Add tasks to this project to populate the map.">
      {!tasks.length ? <p className="flow-state">No tasks match this assignee.</p> : view === 'list' ? <div className="workspace-panel"><TaskRows tasks={tasks} /></div> :
        <div className="workspace-panel flow-map" tabIndex={0} aria-label="Scrollable project relationship map">
          <div style={{ fontSize: `${zoom}%` }}><h2><GitBranch size={20} />{project}</h2><ul>{tasks.map((task) => <li key={task._id}><Link to={taskLink(task)}><small>{task.key}</small>{task.title}<Badge>{task.status}</Badge></Link><span>{task.assignee?.name || 'Unassigned'}</span></li>)}</ul></div>
        </div>}
    </ResultsState>
  </div>;
}

export function ProjectTimelinePage() {
  const { projectId } = useParams();
  const result = useResults(projectTasks, projectId);
  const tasks = (result.data ?? []).filter((task) => task.startDate || task.dueDate);
  return <div className="flow-page"><Link to={`/app/projects/${projectId}/board`} className="flow-back">← Project board</Link><FlowHeading title="Project timeline" description="Plan around task start dates and delivery deadlines." />
    <ResultsState result={result} empty="This project has no tasks yet.">
      <ol className="workspace-panel flow-rows">{tasks.map((task) => <li key={task._id}><CalendarDays size={17} /><Link to={taskLink(task)}><small>{task.key}</small><strong>{task.title}</strong></Link><span>{[task.startDate,task.dueDate].filter(Boolean).map((date) => dateFormat.format(new Date(date))).join(' → ')}</span><Badge>{task.status}</Badge></li>)}</ol>
      {!tasks.length && <p className="flow-state">Add start or due dates to see tasks here.</p>}
    </ResultsState>
  </div>;
}
