import React from 'react';
import { Button } from './Button';

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className = ''
}) {
  return (
    <div className={`flex flex-col items-center justify-center text-center workspace-panel p-8 ${className}`}>
      {Icon && <span className="overview-icon tone-purple mb-3"><Icon size={20} aria-hidden="true" /></span>}
      <h4 className="text-base font-semibold text-[var(--workspace-text)] mb-1">
        {title}
      </h4>
      {description && (
        <p className="text-sm text-[var(--workspace-muted)] max-w-sm mb-4 leading-relaxed">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <Button variant="crimson" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
