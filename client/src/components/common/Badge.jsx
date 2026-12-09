import React from 'react';

const LABEL_TONES = {
  Backlog: 'neutral', Todo: 'neutral', Archived: 'neutral', Viewer: 'neutral', Low: 'neutral',
  'In Progress': 'purple', 'In Review': 'purple', 'Project Manager': 'purple',
  Done: 'green', Active: 'green', Completed: 'green', 'Team Member': 'green',
  Planning: 'blue', Medium: 'blue',
  'On Hold': 'orange', High: 'orange',
  Admin: 'red', Urgent: 'red'
};

const VARIANT_TONES = {
  danger: 'red', overdue: 'red', success: 'green', brand: 'purple', crimson: 'purple'
};

export function Badge({ children, variant = 'default', size = 'sm', dot = false, className = '' }) {
  const label = typeof children === 'string' ? children : '';
  const tone = Object.hasOwn(LABEL_TONES, label) ? LABEL_TONES[label] : (VARIANT_TONES[variant] || 'neutral');
  const sizeClasses = size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs';
  const showDot = dot || ['Active', 'In Progress', 'Urgent'].includes(label);

  return (
    <span className={`workspace-badge tone-${tone} inline-flex max-w-full items-center gap-1.5 rounded-full font-semibold ${sizeClasses} ${className}`}>
      {showDot && <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />}
      {children}
    </span>
  );
}
