import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit2, Trash2, Users } from 'lucide-react';
import {
  deleteProject,
  getProjectById,
  updateProject,
} from '../services/projectService.js';
import { getTasks } from '../services/taskService.js';
import { getApiErrorMessage } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import LoadingState from '../components/LoadingState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Button from '../components/Button.jsx';
import Badge from '../components/Badge.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import ProjectFormModal from '../components/projects/ProjectFormModal.jsx';
import { formatDate, PRIORITY_LABELS, STATUS_LABELS } from '../utils/format.js';

export default function ProjectDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [proj, taskData] = await Promise.all([
        getProjectById(id),
        getTasks({ project: id, limit: 100 }),
      ]);
      setProject(proj);
      setTasks(taskData.tasks || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load project details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const isOwner = useMemo(() => {
    if (!project || !user) return false;
    return String(project.owner?._id || project.owner) === String(user._id);
  }, [project, user]);

  const progress = useMemo(() => {
    if (tasks.length === 0) return 0;
    const done = tasks.filter((t) => t.status === 'done').length;
    return Math.round((done / tasks.length) * 100);
  }, [tasks]);

  const handleUpdateProject = async (payload) => {
    await updateProject(id, payload);
    toast.success('Project updated.');
    await loadDetails();
  };

  const handleDeleteProject = async () => {
    setDeleting(true);
    try {
      await deleteProject(id);
      toast.success('Project deleted.');
      navigate('/projects', { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete project.'));
      setDeleting(false);
    }
  };

  if (loading) return <LoadingState message='Loading project details...' />;
  if (error) return <ErrorState message={error} onRetry={loadDetails} />;
  if (!project) return <ErrorState message='Project not found.' />;

  return (
    <div className='space-y-6'>
      <div>
        <Link
          to='/projects'
          className='inline-flex items-center gap-1.5 text-sm text-[#71717A] hover:text-[#18181B]'
        >
          <ArrowLeft className='h-4 w-4' />
          <span>Back to Projects</span>
        </Link>
      </div>

      <div className='rounded-lg border border-[#E4E4E7] bg-white p-6'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
          <div>
            <h1 className='text-2xl font-semibold tracking-tight text-[#18181B]'>
              {project.name}
            </h1>
            <p className='mt-1.5 text-sm text-[#71717A]'>
              {project.description || 'No description provided.'}
            </p>
            <p className='mt-3 text-xs text-[#71717A]'>
              Owner: <span className='font-medium text-[#18181B]'>{project.owner?.name || 'Unknown'}</span> · Created {formatDate(project.createdAt)}
            </p>
          </div>

          {isOwner ? (
            <div className='flex shrink-0 items-center gap-2'>
              <Button variant='secondary' onClick={() => setEditOpen(true)} className='gap-1.5'>
                <Edit2 className='h-3.5 w-3.5' />
                <span>Edit</span>
              </Button>
              <Button
                variant='secondary'
                onClick={() => setDeleteOpen(true)}
                className='gap-1.5 text-red-600 hover:bg-red-50'
              >
                <Trash2 className='h-3.5 w-3.5' />
                <span>Delete</span>
              </Button>
            </div>
          ) : null}
        </div>

        <div className='mt-6'>
          <div className='flex items-center justify-between text-xs text-[#71717A]'>
            <span>Project Progress ({tasks.length} {tasks.length === 1 ? 'task' : 'tasks'})</span>
            <span className='font-medium text-[#18181B]'>{progress}%</span>
          </div>
          <div className='mt-1.5 h-2 w-full overflow-hidden rounded-full bg-zinc-100'>
            <div
              className='h-full rounded-full bg-[#18181B] transition-all'
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <div className='grid gap-6 lg:grid-cols-3'>
        {/* Members */}
        <section className='rounded-lg border border-[#E4E4E7] bg-white p-5'>
          <div className='mb-4 flex items-center justify-between'>
            <h2 className='flex items-center gap-2 text-base font-semibold text-[#18181B]'>
              <Users className='h-4 w-4 text-[#71717A]' />
              <span>Members ({project.members?.length || 0})</span>
            </h2>
          </div>

          <div className='divide-y divide-[#E4E4E7]'>
            {(project.members || []).map((member) => {
              const memberId = String(member._id || member);
              const isProjOwner = memberId === String(project.owner?._id || project.owner);
              return (
                <div key={memberId} className='flex items-center justify-between py-2.5'>
                  <div className='min-w-0'>
                    <p className='truncate text-sm font-medium text-[#18181B]'>
                      {member.name || memberId}
                    </p>
                    {member.email ? (
                      <p className='truncate text-xs text-[#71717A]'>{member.email}</p>
                    ) : null}
                  </div>
                  {isProjOwner ? <Badge>Owner</Badge> : <Badge tone='neutral'>Member</Badge>}
                </div>
              );
            })}
          </div>
        </section>

        {/* Project Tasks */}
        <section className='rounded-lg border border-[#E4E4E7] bg-white p-5 lg:col-span-2'>
          <div className='mb-4 flex items-center justify-between'>
            <h2 className='text-base font-semibold text-[#18181B]'>Project Tasks</h2>
            <Link to='/tasks'>
              <Button variant='secondary'>Manage in Tasks</Button>
            </Link>
          </div>

          {tasks.length === 0 ? (
            <EmptyState
              title='No tasks in this project'
              description='Create tasks from the Tasks page and assign them to this project.'
            />
          ) : (
            <div className='divide-y divide-[#E4E4E7]'>
              {tasks.map((task) => (
                <div key={task._id} className='flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between'>
                  <div className='min-w-0'>
                    <p className='truncate text-sm font-medium text-[#18181B]'>{task.title}</p>
                    <p className='text-xs text-[#71717A]'>
                      Assignee: {task.assignee?.name || 'Unassigned'} · Due {formatDate(task.dueDate)}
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
        </section>
      </div>

      <ProjectFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSubmit={handleUpdateProject}
        initialProject={project}
      />

      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteProject}
        title='Delete Project'
        message={`Are you sure you want to delete "${project.name}"? All related tasks and comments will be permanently removed.`}
        loading={deleting}
      />
    </div>
  );
}
