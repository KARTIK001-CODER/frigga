import { useCallback, useEffect, useMemo, useState } from 'react';
import { Columns3, List, Plus, Search, Trash2, Edit2 } from 'lucide-react';
import { getProjects } from '../services/projectService.js';
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
} from '../services/taskService.js';
import { getApiErrorMessage } from '../services/api.js';
import { useToast } from '../hooks/useToast.js';
import LoadingState from '../components/LoadingState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Button from '../components/Button.jsx';
import Badge from '../components/Badge.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import TaskFormModal from '../components/tasks/TaskFormModal.jsx';
import TaskDetailsModal from '../components/tasks/TaskDetailsModal.jsx';
import { formatDate, isOverdue, PRIORITY_LABELS } from '../utils/format.js';
import { cn } from '../utils/cn.js';

const BOARD_COLUMNS = [
  { key: 'todo', label: 'To Do', match: (s) => s === 'todo' },
  {
    key: 'in_progress',
    label: 'In Progress',
    match: (s) => s === 'in_progress' || s === 'in_review',
  },
  { key: 'done', label: 'Done', match: (s) => s === 'done' },
];

export default function Tasks() {
  const toast = useToast();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [view, setView] = useState('list');
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [taskData, projData] = await Promise.all([
        getTasks({
          project: projectFilter || undefined,
          status: statusFilter || undefined,
          priority: priorityFilter || undefined,
          assignee: assigneeFilter || undefined,
          search: search.trim() || undefined,
          limit: 100,
        }),
        getProjects({ limit: 100 }),
      ]);
      setTasks(taskData.tasks || []);
      setProjects(projData.projects || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load tasks.'));
    } finally {
      setLoading(false);
    }
  }, [projectFilter, statusFilter, priorityFilter, assigneeFilter, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const assigneeOptions = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const p of projects) {
      for (const m of [p.owner, ...(p.members || [])].filter(Boolean)) {
        const id = String(m._id || m);
        if (!seen.has(id)) {
          seen.add(id);
          list.push({ id, name: m.name || id });
        }
      }
    }
    return list;
  }, [projects]);

  const handleSaveTask = async (payload) => {
    if (editingTask) {
      await updateTask(editingTask._id, payload);
      toast.success('Task updated.');
    } else {
      await createTask(payload);
      toast.success('Task created.');
    }
    setEditingTask(null);
    await loadData();
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await updateTask(taskId, { status: newStatus });
      toast.success('Task status updated.');
      await loadData();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update status.'));
    }
  };

  const handleDeleteTask = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      await deleteTask(taskToDelete._id);
      toast.success('Task deleted.');
      setTaskToDelete(null);
      setSelectedTask(null);
      await loadData();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete task.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className='space-y-6'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h1 className='text-2xl font-semibold tracking-tight text-[#18181B]'>My Tasks</h1>
          <p className='mt-1 text-sm text-[#71717A]'>
            Track, filter, and update tasks across your projects.
          </p>
        </div>
        <div className='flex items-center gap-2'>
          <div className='inline-flex rounded-md border border-[#E4E4E7] bg-white p-0.5'>
            <button
              type='button'
              onClick={() => setView('list')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium',
                view === 'list' ? 'bg-[#18181B] text-white' : 'text-[#71717A] hover:text-[#18181B]'
              )}
            >
              <List className='h-3.5 w-3.5' />
              <span>List</span>
            </button>
            <button
              type='button'
              onClick={() => setView('board')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium',
                view === 'board' ? 'bg-[#18181B] text-white' : 'text-[#71717A] hover:text-[#18181B]'
              )}
            >
              <Columns3 className='h-3.5 w-3.5' />
              <span>Board</span>
            </button>
          </div>
          <Button
            onClick={() => {
              setEditingTask(null);
              setFormOpen(true);
            }}
            disabled={projects.length === 0}
            className='gap-1.5'
          >
            <Plus className='h-4 w-4' />
            <span>New Task</span>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className='grid gap-2 sm:grid-cols-2 lg:grid-cols-5'>
        <div className='relative'>
          <Search className='pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#71717A]' />
          <input
            type='text'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Search tasks...'
            className='w-full rounded-md border border-[#E4E4E7] bg-white py-2 pr-3 pl-9 text-sm text-[#18181B] outline-none focus:border-[#18181B] focus:ring-1 focus:ring-[#18181B]'
          />
        </div>

        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          aria-label='Filter by project'
          className='rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] outline-none focus:border-[#18181B]'
        >
          <option value=''>All Projects</option>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label='Filter by status'
          className='rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] outline-none focus:border-[#18181B]'
        >
          <option value=''>All Statuses</option>
          <option value='todo'>To Do</option>
          <option value='in_progress'>In Progress</option>
          <option value='in_review'>In Review</option>
          <option value='done'>Done</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          aria-label='Filter by priority'
          className='rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] outline-none focus:border-[#18181B]'
        >
          <option value=''>All Priorities</option>
          <option value='low'>Low</option>
          <option value='medium'>Medium</option>
          <option value='high'>High</option>
          <option value='urgent'>Urgent</option>
        </select>

        <select
          value={assigneeFilter}
          onChange={(e) => setAssigneeFilter(e.target.value)}
          aria-label='Filter by assignee'
          className='rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] outline-none focus:border-[#18181B]'
        >
          <option value=''>All Assignees</option>
          {assigneeOptions.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingState message='Loading tasks...' />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : tasks.length === 0 ? (
        <EmptyState
          title='No tasks found'
          description={
            projects.length === 0
              ? 'Create a project first before adding tasks.'
              : 'Create a task or adjust your active filters.'
          }
          action={
            projects.length > 0 ? (
              <Button
                onClick={() => {
                  setEditingTask(null);
                  setFormOpen(true);
                }}
              >
                Create Task
              </Button>
            ) : null
          }
        />
      ) : view === 'list' ? (
        <div className='overflow-x-auto rounded-lg border border-[#E4E4E7] bg-white'>
          <table className='w-full min-w-[680px] text-left text-sm'>
            <thead className='border-b border-[#E4E4E7] bg-[#FAFAF9] text-xs font-medium text-[#71717A]'>
              <tr>
                <th className='px-4 py-3'>Task</th>
                <th className='px-4 py-3'>Project</th>
                <th className='px-4 py-3'>Assignee</th>
                <th className='px-4 py-3'>Priority</th>
                <th className='px-4 py-3'>Status</th>
                <th className='px-4 py-3'>Due Date</th>
                <th className='px-4 py-3 text-right'>Actions</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-[#E4E4E7]'>
              {tasks.map((task) => {
                const overdue = isOverdue(task.dueDate, task.status);
                return (
                  <tr key={task._id} className='hover:bg-[#FAFAF9]'>
                    <td className='px-4 py-3 font-medium text-[#18181B]'>
                      <button
                        type='button'
                        onClick={() => setSelectedTask(task)}
                        className='text-left hover:underline'
                      >
                        {task.title}
                      </button>
                    </td>
                    <td className='px-4 py-3 text-[#71717A]'>
                      {task.project?.name || 'Project'}
                    </td>
                    <td className='px-4 py-3 text-[#71717A]'>
                      {task.assignee?.name || 'Unassigned'}
                    </td>
                    <td className='px-4 py-3'>
                      <Badge tone={task.priority}>
                        {PRIORITY_LABELS[task.priority] || task.priority}
                      </Badge>
                    </td>
                    <td className='px-4 py-3'>
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task._id, e.target.value)}
                        aria-label={`Change status for ${task.title}`}
                        className='rounded border border-[#E4E4E7] bg-white px-2 py-1 text-xs text-[#18181B] outline-none focus:border-[#18181B]'
                      >
                        <option value='todo'>To Do</option>
                        <option value='in_progress'>In Progress</option>
                        <option value='in_review'>In Review</option>
                        <option value='done'>Done</option>
                      </select>
                    </td>
                    <td
                      className={cn(
                        'px-4 py-3 text-xs',
                        overdue ? 'font-medium text-red-600' : 'text-[#71717A]'
                      )}
                    >
                      {formatDate(task.dueDate)}
                    </td>
                    <td className='px-4 py-3 text-right'>
                      <div className='inline-flex items-center gap-1'>
                        <button
                          type='button'
                          onClick={() => {
                            setEditingTask(task);
                            setFormOpen(true);
                          }}
                          aria-label={`Edit ${task.title}`}
                          className='rounded p-1.5 text-[#71717A] hover:bg-zinc-100 hover:text-[#18181B]'
                        >
                          <Edit2 className='h-3.5 w-3.5' />
                        </button>
                        <button
                          type='button'
                          onClick={() => setTaskToDelete(task)}
                          aria-label={`Delete ${task.title}`}
                          className='rounded p-1.5 text-[#71717A] hover:bg-red-50 hover:text-red-600'
                        >
                          <Trash2 className='h-3.5 w-3.5' />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className='flex gap-4 overflow-x-auto pb-2'>
          {BOARD_COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => col.match(t.status));
            return (
              <div
                key={col.key}
                className='min-w-[280px] flex-1 rounded-lg border border-[#E4E4E7] bg-zinc-50/70 p-3'
              >
                <div className='mb-3 flex items-center justify-between px-1'>
                  <h2 className='text-xs font-semibold tracking-wide text-[#18181B] uppercase'>
                    {col.label}
                  </h2>
                  <span className='rounded bg-white px-2 py-0.5 text-xs font-medium text-[#71717A] ring-1 ring-[#E4E4E7]'>
                    {colTasks.length}
                  </span>
                </div>

                <div className='space-y-2.5'>
                  {colTasks.length === 0 ? (
                    <p className='rounded-md border border-dashed border-[#E4E4E7] bg-white p-4 text-center text-xs text-[#71717A]'>
                      No tasks
                    </p>
                  ) : (
                    colTasks.map((task) => (
                      <div
                        key={task._id}
                        className='rounded-md border border-[#E4E4E7] bg-white p-3.5 shadow-2xs'
                      >
                        <div className='flex items-start justify-between gap-2'>
                          <button
                            type='button'
                            onClick={() => setSelectedTask(task)}
                            className='text-left text-sm font-medium text-[#18181B] hover:underline'
                          >
                            {task.title}
                          </button>
                          <Badge tone={task.priority}>
                            {PRIORITY_LABELS[task.priority] || task.priority}
                          </Badge>
                        </div>

                        <p className='mt-1 text-xs text-[#71717A]'>
                          {task.project?.name || 'Project'} · {task.assignee?.name || 'Unassigned'}
                        </p>

                        <div className='mt-3 flex items-center justify-between gap-2 border-t border-[#E4E4E7] pt-2.5'>
                          <span className='text-xs text-[#71717A]'>
                            {formatDate(task.dueDate)}
                          </span>
                          <select
                            value={task.status}
                            onChange={(e) => handleStatusChange(task._id, e.target.value)}
                            aria-label={`Move ${task.title} status`}
                            className='rounded border border-[#E4E4E7] bg-[#FAFAF9] px-2 py-1 text-xs text-[#18181B] outline-none'
                          >
                            <option value='todo'>To Do</option>
                            <option value='in_progress'>In Progress</option>
                            <option value='in_review'>In Review</option>
                            <option value='done'>Done</option>
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <TaskFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        projects={projects}
        initialTask={editingTask}
      />

      <TaskDetailsModal
        task={selectedTask}
        projectOwnerId={
          selectedTask
            ? String(
                projects.find(
                  (p) => String(p._id) === String(selectedTask.project?._id || selectedTask.project)
                )?.owner?._id ||
                  projects.find(
                    (p) => String(p._id) === String(selectedTask.project?._id || selectedTask.project)
                  )?.owner ||
                  ''
              )
            : ''
        }
        isOpen={Boolean(selectedTask)}
        onClose={() => setSelectedTask(null)}
        onEdit={(task) => {
          setSelectedTask(null);
          setEditingTask(task);
          setFormOpen(true);
        }}
        onRequestDelete={(task) => setTaskToDelete(task)}
      />

      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        onClose={() => setTaskToDelete(null)}
        onConfirm={handleDeleteTask}
        title='Delete Task'
        message={
          taskToDelete
            ? `Are you sure you want to delete "${taskToDelete.title}"? All comments on this task will also be removed.`
            : ''
        }
        loading={deleting}
      />
    </div>
  );
}
