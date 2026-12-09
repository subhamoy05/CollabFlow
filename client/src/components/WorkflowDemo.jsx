import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDownRight, CalendarDays, Check, Columns3, MessageSquare, MousePointer2, Pause, Play, RotateCcw, UserPlus, Zap } from 'lucide-react';
import { Avatar } from './common/Avatar';
import { BoardTaskContent } from './tasks/BoardTaskContent';

const maya = { name: 'Maya Chen' };
const jon = { name: 'Jon Bell' };
const steps = [
  { label: 'Brief', user: jon, status: 'Todo', action: 'Jon added a task', detail: 'The launch page needs a final review.', icon: Columns3 },
  { label: 'Assign', user: jon, status: 'Todo', action: 'Jon assigned Maya Chen', detail: 'Maya owns the final review.', icon: UserPlus },
  { label: 'Move', user: maya, status: 'In Progress', action: 'Maya moved the task to In progress', detail: 'The team sees the board update as work starts.', icon: ArrowDownRight },
  { label: 'Comment', user: jon, status: 'In Progress', action: 'Jon commented on WEB-13', detail: '“Copy is approved. Ready to ship.”', icon: MessageSquare },
  { label: 'Done', user: maya, status: 'Done', action: 'Maya marked the task done', detail: 'The review is signed off and the task is closed.', icon: Check },
  { label: 'Progress', user: maya, status: 'Done', action: 'Project progress updated', detail: 'Two of the three tasks are complete.', icon: Check }
];
const columns = [
  { status: 'Todo', label: 'To do', tone: 'todo' },
  { status: 'In Progress', label: 'In progress', tone: 'active' },
  { status: 'Done', label: 'Done', tone: 'done' }
];
const launchTask = { key: 'WEB-13', priority: 'High', title: 'Review launch page' };
const supportingTasks = [
  { key: 'WEB-14', priority: 'Medium', title: 'Schedule release', status: 'Todo', assignee: jon },
  { key: 'WEB-12', priority: 'Low', title: 'Approve launch copy', status: 'Done', assignee: jon }
];
const views = [
  { label: 'Board', icon: Columns3 },
  { label: 'Calendar', icon: CalendarDays },
  { label: 'Sprint', icon: Zap }
];

export function WorkflowDemo({ view, setView, storyStep, projectName = "Website launch" }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false);
  const panelRef = useRef(null);
  const movingTaskRef = useRef(null);
  const previousTaskRect = useRef(null);
  const cursorRef = useRef(null);
  const stageRef = useRef(null);
  const step = steps[stepIndex];
  const finished = stepIndex === steps.length - 1;
  const tasks = [{
    ...launchTask,
    status: step.status,
    assignee: stepIndex > 0 ? maya : null,
    checklist: [{ completed: true }, { completed: stepIndex >= 4 }]
  }, ...supportingTasks];
  const completed = tasks.filter((task) => task.status === 'Done').length;
  const progress = Math.round((completed / tasks.length) * 100);
  const autoPlaying = playing && !finished && view === 'Board' && !reducedMotion;

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onChange = (event) => setReducedMotion(event.matches);
    media?.addEventListener?.('change', onChange);
    return () => media?.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.32 });
    observer.observe(panelRef.current);
    return () => observer.disconnect();
  }, []);

  function showStep(index) {
    previousTaskRect.current = movingTaskRef.current?.getBoundingClientRect() ?? null;
    setStepIndex(index);
  }

  useEffect(() => {
    if (storyStep == null) return;
    setPlaying(false);
    showStep(storyStep);
  }, [storyStep]);

  useEffect(() => {
    if (!inView || !autoPlaying) return;
    const timer = window.setTimeout(() => showStep(stepIndex + 1), stepIndex === 0 ? 1700 : 2200);
    return () => window.clearTimeout(timer);
  }, [autoPlaying, inView, stepIndex]);

  useLayoutEffect(() => {
    const element = movingTaskRef.current;
    const previous = previousTaskRect.current;
    previousTaskRect.current = null;
    if (!element || view !== 'Board') return;

    const current = element.getBoundingClientRect();
    if (previous && !reducedMotion && element.animate) {
      const x = previous.left - current.left;
      const y = previous.top - current.top;
      if (Math.abs(x) + Math.abs(y) > 1) {
        element.animate(
          [{ transform: `translate(${x}px, ${y}px) rotate(-1.5deg)`, zIndex: 2 }, { transform: 'translate(0, 0)', zIndex: 2 }],
          { duration: 580, easing: 'cubic-bezier(.22, .8, .3, 1)' }
        );
      }
    }

    const placeCursor = (taskBounds) => {
      const stage = stageRef.current;
      const cursor = cursorRef.current;
      if (!stage || !cursor) return;
      const stageBounds = stage.getBoundingClientRect();
      const target = stepIndex === 3 ? stage.querySelector('.workflow-activity')
        : stepIndex === 1 ? element.querySelector('.board-task-assignee') : element;
      const bounds = target === element ? taskBounds : target?.getBoundingClientRect();
      if (!bounds) return;
      cursor.style.setProperty('--cursor-x', `${bounds.left - stageBounds.left + bounds.width * .72}px`);
      cursor.style.setProperty('--cursor-y', `${bounds.top - stageBounds.top + bounds.height * .64}px`);
      cursor.dataset.placed = 'true';
    };
    placeCursor(current);
    const onResize = () => placeCursor(element.getBoundingClientRect());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [stepIndex, reducedMotion, view]);

  function selectStep(index) {
    setPlaying(false);
    if (index !== stepIndex) showStep(index);
  }

  function togglePlayback() {
    if (reducedMotion) selectStep(finished ? 0 : stepIndex + 1);
    else if (finished) {
      showStep(0);
      setPlaying(true);
    } else setPlaying((active) => !active);
  }

  function dropTask(event, status) {
    event.preventDefault();
    if (event.dataTransfer.getData('text/plain') !== launchTask.key) return;
    selectStep(status === 'Todo' ? 1 : status === 'In Progress' ? 2 : 4);
  }

  const EventIcon = step.icon;
  const playbackLabel = reducedMotion ? (finished ? 'Reset demo' : 'Next step')
    : finished ? 'Replay demo' : playing ? 'Pause demo' : 'Play demo';
  const PlaybackIcon = finished ? RotateCcw : reducedMotion ? ArrowDownRight : playing ? Pause : Play;

  return (
    <figure className="workflow-demo" id="console" ref={panelRef} aria-labelledby="workflow-preview-title">
      <figcaption className="workflow-caption">
        <span id="workflow-preview-title"><span className="workflow-signal" /> CollabFlow in action</span>
        <span>Sample workspace</span>
      </figcaption>
      <div className={`workflow-frame ${inView ? 'is-in-view' : ''}`}>
        <header className="workflow-project">
          <div className="workflow-project-id"><span aria-hidden="true">W</span><div><strong>{projectName}</strong><small>Studio workspace</small></div></div>
          <div className="workflow-team" aria-label="Demo team: Maya Chen and Jon Bell"><Avatar user={maya} size="xs" /><Avatar user={jon} size="xs" /></div>
        </header>
        <div className="workflow-toolbar">
          <div className="workflow-views" role="group" aria-label="Project view">
            {views.map(({ label, icon: Icon }) => (
              <button type="button" key={label} aria-pressed={view === label} onClick={() => setView(label)}><Icon size={13} aria-hidden="true" />{label}</button>
            ))}
          </div>
          <div className="workflow-progress">
            <div className="workflow-progress-track" role="progressbar" aria-label="Example project completion" aria-valuenow={progress}>
              <span style={{ width: `${progress}%` }} />
            </div>
            <span key={progress} className="workflow-percent">{progress}%</span>
          </div>
        </div>

        <div className="workflow-stage" ref={stageRef}>
          {view === 'Board' && (
            <>
              <div className="workflow-board" aria-label="Example Kanban board">
                {columns.map(({ status, label, tone }) => {
                  const items = tasks.filter((task) => task.status === status);
                  return (
                    <section key={status} aria-label={label} className="workflow-column"
                      onDragOver={(event) => event.preventDefault()} onDrop={(event) => dropTask(event, status)}>
                      <h2><span className={`workflow-status workflow-status-${tone}`} />{label}<span>{items.length}</span></h2>
                      <ul>
                        {items.map((task) => {
                          const featured = task.key === launchTask.key;
                          return (
                            <li className={`workflow-card ${featured ? 'workflow-card-featured' : ''}`} key={task.key}
                              ref={featured ? movingTaskRef : undefined} draggable={featured}
                              onDragStart={featured ? (event) => {
                                setPlaying(false);
                                event.dataTransfer.setData('text/plain', launchTask.key);
                              } : undefined}>
                              <BoardTaskContent task={task} />
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  );
                })}
              </div>
              <div className="workflow-activity" aria-live={autoPlaying ? 'off' : 'polite'}>
                <div className="workflow-event" key={stepIndex}>
                  <span className="workflow-event-icon"><EventIcon size={15} aria-hidden="true" /></span>
                  <div><strong>{step.action}</strong><p>{step.detail}</p></div>
                  <Avatar user={step.user} size="xs" />
                </div>
              </div>
              {!reducedMotion && <span ref={cursorRef} className="workflow-cursor" aria-hidden="true"><MousePointer2 size={16} /></span>}
            </>
          )}

          {view === 'Calendar' && (
            <div className="workflow-alt" aria-label="Example calendar">
              <p>Launch week</p>
              <div className="workflow-calendar">
                {tasks.map((task, index) => (
                  <section key={task.key}><h2>{['Mon', 'Wed', 'Fri'][index]}</h2><span>{[14, 16, 18][index]}</span><p>{task.title}</p></section>
                ))}
              </div>
            </div>
          )}

          {view === 'Sprint' && (
            <div className="workflow-alt" aria-label="Example sprint">
              <p>Launch sprint · {completed} of {tasks.length} done</p>
              <ul className="workflow-sprint">
                {tasks.map((task) => <li key={task.key}><span>{task.key}</span><strong>{task.title}</strong><span>{task.status}</span></li>)}
              </ul>
            </div>
          )}
        </div>

        {view === 'Board' && (
          <div className="workflow-controls">
            <div className="workflow-steps" role="group" aria-label="Demo steps">
              {steps.map(({ label }, index) => <button type="button" key={label} aria-pressed={index === stepIndex} onClick={() => selectStep(index)}>{label}</button>)}
            </div>
            <button type="button" onClick={togglePlayback} className="workflow-play" aria-label={playbackLabel} title={playbackLabel}><PlaybackIcon size={15} aria-hidden="true" /></button>
          </div>
        )}
      </div>
    </figure>
  );
}
