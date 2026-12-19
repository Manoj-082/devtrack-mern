import { useCallback, useEffect, useState } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000/api/tasks';
const STATUS_FILTERS = ['All', 'Todo', 'In Progress', 'Done'];
const TASK_STATUSES = ['Todo', 'In Progress', 'Done'];
const PRIORITIES = ['Low', 'Medium', 'High'];
const MAX_TITLE_LENGTH = 100;

function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getPriorityClass(priority) {
  switch (priority) {
    case 'High':
      return 'priority-high';
    case 'Low':
      return 'priority-low';
    default:
      return 'priority-medium';
  }
}

function getStatusDotClass(status) {
  switch (status) {
    case 'In Progress':
      return 'dot-progress';
    case 'Done':
      return 'dot-done';
    default:
      return 'dot-todo';
  }
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Per-task action states
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchTasks = useCallback(async (selectedStatus, signal) => {
    setLoading(true);
    setError('');

    try {
      const url =
        selectedStatus && selectedStatus !== 'All'
          ? `${API_URL}?status=${encodeURIComponent(selectedStatus)}`
          : API_URL;

      const response = await fetch(url, { signal });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || `Failed to load tasks (HTTP ${response.status})`);
      }

      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(
        err.message === 'Failed to fetch'
          ? 'Unable to connect to the DevTrack server at http://localhost:5000. Make sure the backend is running.'
          : err.message || 'An unexpected error occurred while loading tasks.'
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchTasks(statusFilter, controller.signal);
    return () => controller.abort();
  }, [statusFilter, fetchTasks]);

  async function handleCreateTask(event) {
    event.preventDefault();
    setError('');
    setNotice('');

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please enter a task title before creating a task.');
      return;
    }

    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      setError(`Task title cannot exceed ${MAX_TITLE_LENGTH} characters.`);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: trimmedTitle,
          description: description.trim(),
          priority,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || `Failed to create task (HTTP ${response.status})`);
      }

      setTitle('');
      setDescription('');
      setPriority('Medium');

      if (statusFilter === 'All' || statusFilter === data.status) {
        setTasks((prev) => [data, ...prev]);
        setNotice('Task created successfully.');
      } else {
        setNotice(
          `Task created with status "${data.status}". Switch to All or ${data.status} to view it.`
        );
      }
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Unable to reach the server to create the task. Please verify the backend is running.'
          : err.message || 'Failed to create task.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleStatusChange(taskId, newStatus) {
    setError('');
    setNotice('');
    setUpdatingId(taskId);

    try {
      const response = await fetch(`${API_URL}/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || `Failed to update task (HTTP ${response.status})`);
      }

      setTasks((prev) => {
        if (statusFilter !== 'All' && data.status !== statusFilter) {
          return prev.filter((task) => task._id !== taskId);
        }
        return prev.map((task) => (task._id === taskId ? data : task));
      });
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Unable to reach the server to update the task status.'
          : err.message || 'Failed to update task status.'
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDeleteTask(taskId) {
    setError('');
    setNotice('');
    setDeletingId(taskId);

    try {
      const response = await fetch(`${API_URL}/${taskId}`, {
        method: 'DELETE',
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || `Failed to delete task (HTTP ${response.status})`);
      }

      setTasks((prev) => prev.filter((task) => task._id !== taskId));
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Unable to reach the server to delete the task.'
          : err.message || 'Failed to delete task.'
      );
    } finally {
      setDeletingId(null);
    }
  }

  const todoCount = tasks.filter((t) => t.status === 'Todo').length;
  const inProgressCount = tasks.filter((t) => t.status === 'In Progress').length;
  const doneCount = tasks.filter((t) => t.status === 'Done').length;

  return (
    <div className="page-bg">
      <div className="aurora-layer" aria-hidden="true">
        <div className="aurora-orb orb-1" />
        <div className="aurora-orb orb-2" />
        <div className="aurora-orb orb-3" />
        <div className="grid-overlay" />
      </div>

      <div className="app-shell">
        <header className="app-header">
          <div className="brand-group">
            <div className="brand-mark" aria-hidden="true">
              DT
            </div>
            <div>
              <h1 className="app-title">DevTrack</h1>
              <p className="app-subtitle">Lightweight Task &amp; Issue Tracker</p>
            </div>
          </div>

          <div className="header-stats" aria-label="Visible task summary">
            <div className="stat-chip">
              <span className="stat-dot dot-all" aria-hidden="true" />
              <span className="stat-value">{tasks.length}</span>
              <span className="stat-label">Shown</span>
            </div>
            {statusFilter === 'All' && (
              <>
                <div className="stat-chip">
                  <span className="stat-dot dot-todo" aria-hidden="true" />
                  <span className="stat-value">{todoCount}</span>
                  <span className="stat-label">Todo</span>
                </div>
                <div className="stat-chip">
                  <span className="stat-dot dot-progress" aria-hidden="true" />
                  <span className="stat-value">{inProgressCount}</span>
                  <span className="stat-label">In Progress</span>
                </div>
                <div className="stat-chip">
                  <span className="stat-dot dot-done" aria-hidden="true" />
                  <span className="stat-value">{doneCount}</span>
                  <span className="stat-label">Done</span>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="main-content">
          {error && (
            <div className="banner banner-error" role="alert">
              <div className="banner-body">
                <strong>Error:</strong> {error}
              </div>
              <div className="banner-actions">
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => fetchTasks(statusFilter)}
                >
                  Retry
                </button>
                <button
                  type="button"
                  className="btn-dismiss"
                  aria-label="Dismiss error"
                  onClick={() => setError('')}
                >
                  &times;
                </button>
              </div>
            </div>
          )}

          {notice && !error && (
            <div className="banner banner-success" role="status">
              <div className="banner-body">{notice}</div>
              <button
                type="button"
                className="btn-dismiss"
                aria-label="Dismiss notification"
                onClick={() => setNotice('')}
              >
                &times;
              </button>
            </div>
          )}

          <section className="card form-card" aria-labelledby="create-task-heading">
            <div className="section-heading-row">
              <span className="section-icon" aria-hidden="true">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </span>
              <h2 id="create-task-heading" className="section-title">
                Create New Task
              </h2>
            </div>

            <form onSubmit={handleCreateTask} className="task-form" noValidate>
              <div className="form-row">
                <div className="form-field form-field-grow">
                  <div className="label-row">
                    <label htmlFor="task-title">
                      Title <span className="required-mark">*</span>
                    </label>
                    <span className="char-count">
                      {title.length}/{MAX_TITLE_LENGTH}
                    </span>
                  </div>
                  <input
                    id="task-title"
                    type="text"
                    placeholder="e.g., Fix login redirect bug on Safari"
                    value={title}
                    maxLength={MAX_TITLE_LENGTH}
                    onChange={(e) => setTitle(e.target.value)}
                    disabled={isSubmitting}
                    required
                  />
                </div>

                <div className="form-field form-field-priority">
                  <label htmlFor="task-priority">Priority</label>
                  <select
                    id="task-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    disabled={isSubmitting}
                  >
                    {PRIORITIES.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="task-description">Description</label>
                <textarea
                  id="task-description"
                  rows={2}
                  placeholder="Add context, steps to reproduce, or acceptance criteria (optional)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={isSubmitting}>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  {isSubmitting ? 'Creating...' : 'Add Task'}
                </button>
              </div>
            </form>
          </section>

          <section className="tasks-section" aria-labelledby="tasks-list-heading">
            <div className="toolbar">
              <div className="section-heading-row">
                <h2 id="tasks-list-heading" className="section-title">
                  Tasks
                </h2>
                <span className="tasks-count-pill">{tasks.length}</span>
              </div>

              <div className="filter-bar" role="tablist" aria-label="Filter tasks by status">
                {STATUS_FILTERS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    role="tab"
                    aria-selected={statusFilter === status}
                    className={`filter-pill ${statusFilter === status ? 'active' : ''}`}
                    onClick={() => setStatusFilter(status)}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="state-box" aria-live="polite">
                <div className="spinner" aria-hidden="true" />
                <p>Loading tasks...</p>
              </div>
            ) : tasks.length === 0 ? (
              <div className="state-box empty-state">
                <div className="empty-icon-wrap" aria-hidden="true">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M9 11l3 3L22 4" />
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                  </svg>
                </div>
                <p className="empty-title">
                  {statusFilter === 'All'
                    ? 'No tasks yet'
                    : `No tasks in "${statusFilter}"`}
                </p>
                <p className="empty-subtitle">
                  {statusFilter === 'All'
                    ? 'Create your first task using the form above to start tracking work.'
                    : 'Try switching to another status filter or create a new task.'}
                </p>
              </div>
            ) : (
              <ul className="task-list">
                {tasks.map((task) => {
                  const priorityClass = getPriorityClass(task.priority);
                  const isBusy = updatingId === task._id || deletingId === task._id;

                  return (
                    <li key={task._id} className={`task-card ${priorityClass}`}>
                      <div className="task-card-main">
                        <div className="task-card-header">
                          <h3 className="task-title">{task.title}</h3>
                          <span className={`priority-badge ${priorityClass}`}>
                            {task.priority}
                          </span>
                        </div>

                        {task.description && (
                          <p className="task-description">{task.description}</p>
                        )}

                        <div className="task-meta">
                          <span className="meta-item">
                            <span
                              className={`stat-dot ${getStatusDotClass(task.status)}`}
                              aria-hidden="true"
                            />
                            {task.status}
                          </span>
                          <span aria-hidden="true">&middot;</span>
                          <span className="meta-item">
                            Created {formatDate(task.createdAt)}
                          </span>
                        </div>
                      </div>

                      <div className="task-card-actions">
                        <div className="status-control">
                          <label htmlFor={`status-${task._id}`} className="sr-only">
                            Status for {task.title}
                          </label>
                          <select
                            id={`status-${task._id}`}
                            className="status-select"
                            value={task.status}
                            disabled={isBusy}
                            onChange={(e) => handleStatusChange(task._id, e.target.value)}
                          >
                            {TASK_STATUSES.map((statusOption) => (
                              <option key={statusOption} value={statusOption}>
                                {statusOption}
                              </option>
                            ))}
                          </select>
                        </div>

                        <button
                          type="button"
                          className="btn-delete"
                          disabled={isBusy}
                          onClick={() => handleDeleteTask(task._id)}
                          aria-label={`Delete task ${task.title}`}
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                            <path d="M10 11v6" />
                            <path d="M14 11v6" />
                            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                          </svg>
                          {deletingId === task._id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
