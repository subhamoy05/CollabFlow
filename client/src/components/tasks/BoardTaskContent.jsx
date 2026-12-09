import React from 'react';
import { CheckSquare, Clock } from 'lucide-react';
import { Avatar } from '../common/Avatar';
import { Badge } from '../common/Badge';

export function BoardTaskContent({ task }) {
  const isOverdue = task.dueDate && new Date() > new Date(task.dueDate) && task.status !== 'Done';
  const checklist = task.checklist ?? [];
  const checked = checklist.filter((item) => item.completed).length;

  return (
    <>
      <div className="board-task-top flex items-center justify-between gap-1 mb-1.5">
        <span className="board-task-key font-mono text-[11px] font-bold text-[var(--workspace-accent-text)]">{task.key}</span>
        <Badge size="xs">{task.priority}</Badge>
      </div>
      <div className="board-task-title font-semibold text-[var(--workspace-text)] line-clamp-2 mb-2.5 leading-snug">
        {task.title}
      </div>
      <div className="board-task-meta flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 text-[10px] text-[var(--workspace-muted)]">
        <div className="board-task-details flex items-center gap-2">
          {task.dueDate && (
            <span className={`flex items-center gap-1 ${isOverdue ? 'text-rose-600 dark:text-rose-400 font-bold' : ''}`}>
              <Clock className="w-3 h-3" />
              {new Date(task.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
            </span>
          )}
          {checklist.length > 0 && (
            <span className="flex items-center gap-1">
              <CheckSquare className="w-3 h-3" />
              {checked}/{checklist.length}
            </span>
          )}
        </div>
        <span className="board-task-assignee" aria-label={task.assignee?.name || 'Unassigned'}>
          <Avatar user={task.assignee} size="xs" />
        </span>
      </div>
    </>
  );
}
