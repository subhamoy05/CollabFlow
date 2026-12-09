import React, { useState, useEffect, useCallback } from 'react';
import { Link, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import {
  Plus,
  Search,
  Filter,
  MessageSquare,
  Users,
  Settings,
  BarChart3,
  ChevronRight,
  FolderKanban,
  AlertTriangle
} from 'lucide-react';
import { projectService } from '../../services/projectService';
import { taskService } from '../../services/taskService';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { BoardTaskContent } from '../../components/tasks/BoardTaskContent';
import { Spinner } from '../../components/common/Spinner';
import { TaskDetailModal } from '../../components/tasks/TaskDetailModal';

const COLUMNS = [
  { id: 'Backlog', label: 'Backlog', color: '#6B7280' },
  { id: 'Todo', label: 'Todo', color: '#9CA3AF' },
  { id: 'In Progress', label: 'In Progress', color: '#7356d3' },
  { id: 'In Review', label: 'In Review', color: '#C084FC' },
  { id: 'Done', label: 'Done', color: '#10B981' }
];

export function ProjectBoardPage() {
  const { projectId } = useParams();
  const { user } = useAuth();
  const { socket, joinProject, leaveProject, isConnected, projectPresence } = useSocket();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedTaskId = searchParams.get('task');
  const setSelectedTaskId = (taskId) => {
    const nextParams = new URLSearchParams(searchParams);
    if (taskId) nextParams.set('task', taskId);
    else nextParams.delete('task');
    setSearchParams(nextParams, { replace: true });
  };
  const [quickCreateColumn, setQuickCreateColumn] = useState(null);
  const [quickTitle, setQuickTitle] = useState('');
  const navigate = useNavigate();

  // Load project details and tasks
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [projRes, taskRes] = await Promise.all([
        projectService.getProject(projectId),
        taskService.getTasks({ projectId, limit: 200 })
      ]);
      setProject(projRes.data);
      setTasks(taskRes.data || []);
    } catch (err) {
      console.error('Failed to load board data:', err);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Join project socket room
  useEffect(() => {
    if (projectId) {
      joinProject(projectId);
    }
    return () => {
      if (projectId) leaveProject(projectId);
    };
  }, [projectId, joinProject, leaveProject]);

  // Socket event listeners for real-time board updates
  useEffect(() => {
    if (!socket) return;

    const handleTaskCreated = (newTask) => {
      setTasks((prev) => {
        if (prev.some((t) => t._id === newTask._id)) return prev;
        return [...prev, newTask];
      });
    };

    const handleTaskUpdated = (updatedTask) => {
      setTasks((prev) =>
        prev.map((t) => (t._id === updatedTask._id ? { ...t, ...updatedTask } : t))
      );
    };

    const handleTaskMoved = ({ taskId, status, order, task }) => {
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? (task || { ...t, status, order }) : t))
      );
    };

    const handleTaskDeleted = ({ taskId }) => {
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
    };

    socket.on('task:created', handleTaskCreated);
    socket.on('task:updated', handleTaskUpdated);
    socket.on('task:moved', handleTaskMoved);
    socket.on('task:deleted', handleTaskDeleted);

    return () => {
      socket.off('task:created', handleTaskCreated);
      socket.off('task:updated', handleTaskUpdated);
      socket.off('task:moved', handleTaskMoved);
      socket.off('task:deleted', handleTaskDeleted);
    };
  }, [socket]);

  // Filter tasks
  const filteredTasks = tasks.filter((t) => {
    if (search) {
      const matchText = `${t.title} ${t.key} ${t.description || ''}`.toLowerCase();
      if (!matchText.includes(search.toLowerCase())) return false;
    }
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
    if (assigneeFilter !== 'all') {
      if (assigneeFilter === 'me' && t.assignee?._id !== user?._id) return false;
      if (assigneeFilter === 'unassigned' && t.assignee) return false;
      if (assigneeFilter !== 'me' && assigneeFilter !== 'unassigned' && t.assignee?._id !== assigneeFilter) return false;
    }
    return true;
  });

  // Group tasks by column status
  const tasksByColumn = {};
  for (const col of COLUMNS) {
    tasksByColumn[col.id] = filteredTasks
      .filter((t) => t.status === col.id)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  // Drag and drop handler with optimistic UI updates
  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;

    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return;
    }

    const sourceStatus = source.droppableId;
    const destStatus = destination.droppableId;

    // Snapshot for rollback on failure
    const originalTasks = [...tasks];

    // Calculate new order
    const destColumnTasks = [...(tasksByColumn[destStatus] || [])];
    if (sourceStatus === destStatus) {
      destColumnTasks.splice(source.index, 1);
    }
    const movedTask = tasks.find((t) => t._id === draggableId);
    if (!movedTask) return;

    // Optimistic local update
    const updatedTask = { ...movedTask, status: destStatus, order: destination.index };
    setTasks((prev) =>
      prev.map((t) => (t._id === draggableId ? updatedTask : t))
    );

    try {
      await taskService.moveTask(draggableId, {
        status: destStatus,
        order: destination.index
      });
    } catch (err) {
      console.error('Failed to move task:', err);
      // Rollback on failure
      setTasks(originalTasks);
    }
  };

  const handleQuickCreate = async (e, columnStatus) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    try {
      const res = await taskService.createTask({
        title: quickTitle.trim(),
        project: projectId,
        status: columnStatus,
        priority: 'Medium'
      });
      setQuickTitle('');
      setQuickCreateColumn(null);
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to create task');
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-full">
      {/* Project Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-3 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span
              className="w-5 h-5 rounded-md flex items-center justify-center text-white font-bold text-[10px]"
              style={{ backgroundColor: project?.color || '#A31C1B' }}
            >
              {project?.key}
            </span>
            <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
              {project?.title}
            </h1>
            <Badge size="xs">{project?.status}</Badge>
            {isConnected && (
              <span className="flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--workspace-muted)] dark:text-slate-400 line-clamp-1">
            {project?.description || 'Real-time Kanban collaboration board.'}
          </p>
        </div>

        {/* Project Action Links (Board, Chat, Sprints, Analytics, Settings) */}
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="glass"
            icon={MessageSquare}
            onClick={() => navigate(`/app/projects/${projectId}/chat`)}
          >
            Chat
          </Button>
          <Button
            size="sm"
            variant="glass"
            icon={BarChart3}
            onClick={() => navigate(`/app/reports`)}
          >
            Reports
          </Button>
          <Button
            size="sm"
            variant="gradient"
            icon={Plus}
            onClick={() => setQuickCreateColumn('Todo')}
          >
            New Task
          </Button>
        </div>
      </div>

      <nav aria-label="Project views" className="flow-project-nav">
        <Link to={`/app/projects/${projectId}/board`} aria-current="page">Board</Link>
        <Link to={`/app/projects/${projectId}/timeline`}>Timeline</Link>
        <Link to={`/app/projects/${projectId}/map`}>Flow Map</Link>
        <Link to={`/app/projects/${projectId}/replay`}>Project Replay</Link>
      </nav>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-2xl glass-card">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-[var(--workspace-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="Filter tasks by title or key"
              placeholder="Filter tasks by title or key…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl workspace-fill border border-[var(--workspace-border)] text-[var(--workspace-text)] placeholder:text-[var(--workspace-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--workspace-accent)]/20 focus:border-[var(--workspace-accent)] transition-all"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="text-xs rounded-xl workspace-fill border border-[var(--workspace-border)] px-3 py-1.5 text-[var(--workspace-text)] focus:outline-none focus:ring-2 focus:ring-[var(--workspace-accent)]/20 focus:border-[var(--workspace-accent)]"
          >
            <option value="all" className="workspace-fill">All Priorities</option>
            <option value="Low" className="workspace-fill">Low</option>
            <option value="Medium" className="workspace-fill">Medium</option>
            <option value="High" className="workspace-fill">High</option>
            <option value="Urgent" className="workspace-fill">Urgent</option>
          </select>

          <select
            aria-label="Filter by assignee"
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="text-xs rounded-xl workspace-fill border border-[var(--workspace-border)] px-3 py-1.5 text-[var(--workspace-text)] focus:outline-none focus:ring-2 focus:ring-[var(--workspace-accent)]/20 focus:border-[var(--workspace-accent)]"
          >
            <option value="all" className="workspace-fill">All Assignees</option>
            <option value="me" className="workspace-fill">Assigned to Me</option>
            <option value="unassigned" className="workspace-fill">Unassigned</option>
          </select>
        </div>
      </div>

      {/* Drag & Drop Kanban Columns Area */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-6 pt-1">
          {COLUMNS.map((column) => {
            const columnTasks = tasksByColumn[column.id] || [];
            return (
              <div
                key={column.id}
                className="w-72 flex-shrink-0 flex flex-col workspace-fill rounded-2xl border border-[var(--workspace-border)] p-3 shadow-lg"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shadow-xs"
                      style={{
                        backgroundColor: column.color,
                        boxShadow: `0 0 8px ${column.color}80`
                      }}
                    />
                    <h3 className="text-xs font-bold text-white">
                      {column.label}
                    </h3>
                    <span className="text-[10px] px-2 py-0.5 rounded-full workspace-field-fill border border-[var(--workspace-border)] text-[var(--workspace-text)] font-mono font-semibold">
                      {columnTasks.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuickCreateColumn(column.id)}
                    className="p-1 rounded-lg text-[var(--workspace-muted)] hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Quick Add Form inside column */}
                {quickCreateColumn === column.id && (
                  <form
                    onSubmit={(e) => handleQuickCreate(e, column.id)}
                    className="mb-3 p-2.5 workspace-field-fill rounded-xl border border-[var(--workspace-accent)]/60 shadow-sm space-y-2"
                  >
                    <input
                      type="text"
                      placeholder="Task title..."
                      value={quickTitle}
                      onChange={(e) => setQuickTitle(e.target.value)}
                      autoFocus
                      className="w-full text-xs bg-transparent border-0 focus:outline-none text-white placeholder:text-[var(--workspace-muted)]"
                    />
                    <div className="flex justify-end gap-1.5">
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={() => {
                          setQuickCreateColumn(null);
                          setQuickTitle('');
                        }}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" size="xs" variant="crimson" disabled={!quickTitle.trim()}>
                        Add Card
                      </Button>
                    </div>
                  </form>
                )}

                {/* Droppable Task Cards Container */}
                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`flex-1 space-y-2.5 min-h-[300px] transition-colors rounded-xl p-1 ${
                        snapshot.isDraggingOver ? 'bg-[var(--workspace-accent)]/10 rounded-xl' : ''
                      }`}
                    >
                      {columnTasks.map((task, index) => (
                        <Draggable key={task._id} draggableId={task._id} index={index}>
                          {(dragProvided, dragSnapshot) => (
                            <div
                              ref={dragProvided.innerRef}
                              {...dragProvided.draggableProps}
                              {...dragProvided.dragHandleProps}
                              onClick={() => setSelectedTaskId(task._id)}
                              className={`p-3.5 rounded-xl workspace-field-fill border text-xs shadow-xs cursor-pointer select-none transition-all duration-200 ${
                                dragSnapshot.isDragging
                                  ? 'shadow-2xl ring-2 ring-[var(--workspace-accent)] scale-[1.03] border-[var(--workspace-accent)] rotate-1 z-50 shadow-sm'
                                  : 'border-[var(--workspace-border)] hover:border-[var(--workspace-accent)]/60 hover:shadow-sm hover:-translate-y-0.5'
                              }`}
                            >
                              <BoardTaskContent task={task} />
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>

      {/* Task Detail Modal */}
      <TaskDetailModal
        taskId={selectedTaskId}
        isOpen={!!selectedTaskId}
        onClose={() => setSelectedTaskId(null)}
        onTaskUpdated={(updated) => {
          setTasks((prev) => prev.map((t) => (t._id === updated._id ? { ...t, ...updated } : t)));
        }}
        onTaskDeleted={(deletedId) => {
          setSelectedTaskId(null);
          setTasks((prev) => prev.filter((t) => t._id !== deletedId));
        }}
      />
    </div>
  );
}
