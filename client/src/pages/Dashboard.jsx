import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, FolderKanban, ListTodo, AlertTriangle } from 'lucide-react';
import { getProjects } from '../services/projectService.js';
import { getTasks } from '../services/taskService.js';
import { getApiErrorMessage } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import LoadingState from '../components/LoadingState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Badge from '../components/Badge.jsx';
import Button from '../components/Button.jsx';
import { formatDate, isOverdue, PRIORITY_LABELS, STATUS_LABELS } from '../utils/format.js';

function getId(val) {
  if (!val) return '';
  return String(val._id || val.id || val);
}

export default function Dashboard() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [totalProjects, setTotalProjects] = useState(0);
  const [tasks, setTasks] = useState([]);
  const [totalTasks, setTotalTasks] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [projData, taskData] = await Promise.all([
        getProjects({ limit: 50 }),
        getTasks({ limit: 100 }),
      ]);
      setProjects(projData.projects || []);
      setTotalProjects(projData.pagination?.total ?? (projData.projects?.length || 0));
      setTasks(taskData.tasks || []);
      setTotalTasks(taskData.pagination?.total ?? (taskData.tasks?.length || 0));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const stats = useMemo(() => {
    const completed = tasks.filter((t) => t.status === 'done').length;
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
    const overdue = tasks.filter((t) => isOverdue(t.dueDate, t.status)).length;
    return {
      totalProjects,
      totalTasks,
      completed,
      inProgress,
      overdue,
    };
  }, [totalProjects, totalTasks, tasks]);

  const projectProgressMap = useMemo(() => {
    const map = new Map();
    for (const task of tasks) {
      const pid = getId(task.project);
      if (!pid) continue;
      const entry = map.get(pid) || { total: 0, done: 0 };
      entry.total += 1;
      if (task.status === 'done') entry.done += 1;
      map.set(pid, entry);
    }
    return map;
  }, [tasks]);

  const myAssignedTasks = useMemo(() => {
    const uid = getId(user);
    return tasks.filter((t) => getId(t.assignee) === uid).slice(0, 5);
  }, [tasks, user]);

  const upcomingDeadlines = useMemo(() => {
    return tasks
      .filter((t) => t.dueDate && t.status !== 'done')
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);
  }, [tasks]);

  if (loading) return <LoadingState message='Loading workspace overview...' />;
  if (error) return <ErrorState message={error} onRetry={loadDashboard} />;

  const statCards = [
    { label: 'Total Projects', value: stats.totalProjects, icon: FolderKanban },
    { label: 'Total Tasks', value: stats.totalTasks, icon: ListTodo },
    { label: 'Completed', value: stats.completed, icon: CheckCircle2 },
    { label: 'In Progress', value: stats.inProgress, icon: Clock },
    { label: 'Overdue', value: stats.overdue, icon: AlertTriangle },
  ];

  return (
    <div className='space-y-8'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h1 className='text-2xl font-semibold tracking-tight text-[#18181B]'>
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className='mt-1 text-sm text-[#71717A]'>
            Here is an overview of your projects and tasks across SprintDesk.
          </p>
        </div>
        <div className='flex items-center gap-2'>
          <Link to='/projects'>
            <Button variant='secondary'>View Projects</Button>
          </Link>
          <Link to='/tasks'>
            <Button>View Tasks</Button>
          </Link>
        </div>
      </div>

      {/* Overview Statistics */}
      <section className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5'>
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className='rounded-lg border border-[#E4E4E7] bg-white p-4'
            >
              <div className='flex items-center justify-between text-[#71717A]'>
                <span className='text-xs font-medium'>{card.label}</span>
                <Icon className='h-4 w-4' />
              </div>
              <p className='mt-2 text-2xl font-semibold tracking-tight text-[#18181B]'>
                {card.value}
              </p>
            </div>
          );
        })}
      </section>

      <div className='grid gap-6 lg:grid-cols-2'>
        {/* Recent Projects */}
        <section className='rounded-lg border border-[#E4E4E7] bg-white p-5'>
          <div className='mb-4 flex items-center justify-between'>
            <h2 className='text-base font-semibold text-[#18181B]'>Recent Projects</h2>
            <Link
              to='/projects'
              className='inline-flex items-center gap-1 text-xs font-medium text-[#71717A] hover:text-[#18181B]'
            >
              <span>All projects</span>
              <ArrowRight className='h-3.5 w-3.5' />
            </Link>
          </div>

          {projects.length === 0 ? (
            <EmptyState
              title='No projects yet'
              description='Create your first project to organize tasks and team members.'
              action={
                <Link to='/projects'>
                  <Button variant='secondary'>Go to Projects</Button>
                </Link>
              }
            />
          ) : (
            <div className='space-y-3'>
              {projects.slice(0, 4).map((project) => {
                const counts = projectProgressMap.get(String(project._id)) || { total: 0, done: 0 };
                const pct = counts.total > 0 ? Math.round((counts.done / counts.total) * 100) : 0;
                return (
                  <Link
                    key={project._id}
                    to={`/projects/${project._id}`}
                    className='block rounded-md border border-[#E4E4E7] p-3.5 transition-colors hover:bg-[#FAFAF9]'
                  >
                    <div className='flex items-start justify-between gap-2'>
                      <div className='min-w-0'>
                        <h3 className='truncate text-sm font-medium text-[#18181B]'>
                          {project.name}
                        </h3>
                        <p className='mt-0.5 line-clamp-1 text-xs text-[#71717A]'>
                          {project.description || 'No description provided'}
                        </p>
                      </div>
                      <span className='shrink-0 text-xs font-medium text-[#71717A]'>
                        {counts.total} {counts.total === 1 ? 'task' : 'tasks'}
                      </span>
                    </div>
                    <div className='mt-3 flex items-center justify-between gap-3 text-xs text-[#71717A]'>
                      <span>Owner: {project.owner?.name || 'Unknown'}</span>
                      <span>{pct}% complete</span>
                    </div>
                    <div className='mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100'>
                      <div
                        className='h-full rounded-full bg-[#18181B] transition-all'
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Task Overview */}
        <section className='space-y-6'>
          <div className='rounded-lg border border-[#E4E4E7] bg-white p-5'>
            <div className='mb-4 flex items-center justify-between'>
              <h2 className='text-base font-semibold text-[#18181B]'>Assigned to You</h2>
              <Link
                to='/tasks'
                className='inline-flex items-center gap-1 text-xs font-medium text-[#71717A] hover:text-[#18181B]'
              >
                <span>All tasks</span>
                <ArrowRight className='h-3.5 w-3.5' />
              </Link>
            </div>

            {myAssignedTasks.length === 0 ? (
              <p className='text-sm text-[#71717A]'>No tasks currently assigned to you.</p>
            ) : (
              <div className='divide-y divide-[#E4E4E7]'>
                {myAssignedTasks.map((task) => (
                  <div key={task._id} className='flex items-center justify-between gap-3 py-2.5'>
                    <div className='min-w-0'>
                      <p className='truncate text-sm font-medium text-[#18181B]'>{task.title}</p>
                      <p className='truncate text-xs text-[#71717A]'>
                        {task.project?.name || 'Project'} · Due {formatDate(task.dueDate)}
                      </p>
                    </div>
                    <div className='flex shrink-0 items-center gap-1.5'>
                      <Badge tone={task.priority}>{PRIORITY_LABELS[task.priority] || task.priority}</Badge>
                      <Badge tone={task.status}>{STATUS_LABELS[task.status] || task.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className='rounded-lg border border-[#E4E4E7] bg-white p-5'>
            <h2 className='mb-4 text-base font-semibold text-[#18181B]'>Recently Updated Tasks</h2>
            {tasks.length === 0 ? (
              <p className='text-sm text-[#71717A]'>No tasks yet.</p>
            ) : (
              <div className='divide-y divide-[#E4E4E7]'>
                {tasks.slice(0, 5).map((task) => (
                  <div key={task._id} className='flex items-center justify-between gap-3 py-2.5'>
                    <div className='min-w-0'>
                      <p className='truncate text-sm font-medium text-[#18181B]'>{task.title}</p>
                      <p className='truncate text-xs text-[#71717A]'>
                        {task.project?.name || 'Project'} · Updated {formatDate(task.updatedAt)}
                      </p>
                    </div>
                    <Badge tone={task.status}>{STATUS_LABELS[task.status] || task.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className='rounded-lg border border-[#E4E4E7] bg-white p-5'>
            <h2 className='mb-4 text-base font-semibold text-[#18181B]'>Upcoming Deadlines</h2>
            {upcomingDeadlines.length === 0 ? (
              <p className='text-sm text-[#71717A]'>No upcoming task deadlines.</p>
            ) : (
              <div className='divide-y divide-[#E4E4E7]'>
                {upcomingDeadlines.map((task) => {
                  const overdue = isOverdue(task.dueDate, task.status);
                  return (
                    <div key={task._id} className='flex items-center justify-between gap-3 py-2.5'>
                      <div className='min-w-0'>
                        <p className='truncate text-sm font-medium text-[#18181B]'>{task.title}</p>
                        <p className='truncate text-xs text-[#71717A]'>
                          {task.project?.name || 'Project'}
                        </p>
                      </div>
                      <span
                        className={
                          overdue
                            ? 'shrink-0 text-xs font-medium text-red-600'
                            : 'shrink-0 text-xs text-[#71717A]'
                        }
                      >
                        {overdue ? `Overdue (${formatDate(task.dueDate)})` : formatDate(task.dueDate)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
