import React, { useState, useEffect } from 'react';
import { taskService } from '../../services/taskService';
import { projectService } from '../../services/projectService';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Button } from '../common/Button';

export function QuickTaskModal({ isOpen, onClose, onTaskCreated }) {
  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projectsError, setProjectsError] = useState(false);
  const [projectId, setProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [status, setStatus] = useState('Todo');
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setError('');
    setProjectsLoading(true);
    setProjectsError(false);
    projectService.getProjects({ limit: 100 })
      .then((response) => {
        if (!active) return;
        const list = response?.data || [];
        setProjects(list);
        setProjectId((selected) => list.some((project) => project._id === selected) ? selected : (list[0]?._id || ''));
      })
      .catch(() => {
        if (active) setProjectsError(true);
      })
      .finally(() => {
        if (active) setProjectsLoading(false);
      });
    return () => { active = false; };
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !projectId || projectsLoading || projectsError) return;

    try {
      setLoading(true);
      setError('');
      const res = await taskService.createTask({
        title: title.trim(),
        description: description.trim(),
        project: projectId,
        priority,
        status,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null
      });

      setTitle('');
      setDescription('');
      setDueDate('');
      onClose();
      if (onTaskCreated) onTaskCreated(res.data);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="New task"
      description="Choose a project and add the task details."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div role="alert" className="auth-error">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="quick-task-project" className="block text-xs font-semibold text-[var(--workspace-text)] mb-1.5">
            Project
          </label>
          <select
            id="quick-task-project"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            required
            disabled={projectsLoading || projectsError || projects.length === 0}
            className="w-full text-sm rounded-xl workspace-field-fill border border-[var(--workspace-border)] px-3.5 py-2 text-white focus:outline-none focus:border-[var(--workspace-accent)] focus:ring-2 focus:ring-[var(--workspace-accent)]/25"
          >
            {(projectsLoading || projectsError || projects.length === 0) && (
              <option value={projectId}>{projectsLoading ? 'Loading projects…' : projectsError ? 'Unable to load projects' : 'No projects available'}</option>
            )}
            {!projectsLoading && !projectsError && projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title} ({p.key})
              </option>
            ))}
          </select>
        </div>

        <Input
          label="Task Title"
          placeholder="e.g. Implement authentication middleware"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          data-dialog-focus=""
        />

        <div>
          <label htmlFor="quick-task-description" className="block text-xs font-semibold text-[var(--workspace-text)] mb-1.5">
            Description
          </label>
          <textarea
            id="quick-task-description"
            rows={3}
            placeholder="Add relevant acceptance criteria or notes..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full text-sm rounded-xl workspace-field-fill border border-[var(--workspace-border)] p-3 text-white placeholder:text-[var(--workspace-muted)] focus:outline-none focus:border-[var(--workspace-accent)] focus:ring-2 focus:ring-[var(--workspace-accent)]/25"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="quick-task-priority" className="block text-xs font-semibold text-[var(--workspace-text)] mb-1.5">
              Priority
            </label>
            <select
              id="quick-task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full text-sm rounded-xl workspace-field-fill border border-[var(--workspace-border)] px-3 py-2 text-white focus:outline-none focus:border-[var(--workspace-accent)] focus:ring-2 focus:ring-[var(--workspace-accent)]/25"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>

          <div>
            <label htmlFor="quick-task-status" className="block text-xs font-semibold text-[var(--workspace-text)] mb-1.5">
              Status
            </label>
            <select
              id="quick-task-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full text-sm rounded-xl workspace-field-fill border border-[var(--workspace-border)] px-3 py-2 text-white focus:outline-none focus:border-[var(--workspace-accent)] focus:ring-2 focus:ring-[var(--workspace-accent)]/25"
            >
              <option value="Backlog">Backlog</option>
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="In Review">In Review</option>
              <option value="Done">Done</option>
            </select>
          </div>

          <div>
            <label htmlFor="quick-task-due" className="block text-xs font-semibold text-[var(--workspace-text)] mb-1.5">
              Due Date
            </label>
            <input
              id="quick-task-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full text-sm rounded-xl workspace-field-fill border border-[var(--workspace-border)] px-3 py-2 text-white focus:outline-none focus:border-[var(--workspace-accent)] focus:ring-2 focus:ring-[var(--workspace-accent)]/25"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--workspace-border)]">
          <Button variant="charcoal" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="crimson"
            size="sm"
            loading={loading}
            disabled={!title.trim() || !projectId || projectsLoading || projectsError}
            className="shadow-sm"
          >
            Create Task
          </Button>
        </div>
      </form>
    </Modal>
  );
}
