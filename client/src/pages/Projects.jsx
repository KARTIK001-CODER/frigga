import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Users, Calendar } from 'lucide-react';
import { createProject, getProjects } from '../services/projectService.js';
import { getTasks } from '../services/taskService.js';
import { getApiErrorMessage } from '../services/api.js';
import { useToast } from '../hooks/useToast.js';
import LoadingState from '../components/LoadingState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Button from '../components/Button.jsx';
import ProjectFormModal from '../components/projects/ProjectFormModal.jsx';
import { formatDate } from '../utils/format.js';

export default function Projects() {
  const toast = useToast();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [projData, taskData] = await Promise.all([
        getProjects({ page, limit: 9, search: searchQuery || undefined }),
        getTasks({ limit: 100 }),
      ]);
      setProjects(projData.projects || []);
      setPagination(projData.pagination || { page: 1, pages: 1, total: 0 });
      setTasks(taskData.tasks || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load projects.'));
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const taskStatsByProject = useMemo(() => {
    const map = new Map();
    for (const task of tasks) {
      const pid = String(task.project?._id || task.project || '');
      if (!pid) continue;
      const entry = map.get(pid) || { total: 0, done: 0 };
      entry.total += 1;
      if (task.status === 'done') entry.done += 1;
      map.set(pid, entry);
    }
    return map;
  }, [tasks]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  };

  const handleCreateProject = async (payload) => {
    await createProject(payload);
    toast.success('Project created.');
    setPage(1);
    await loadProjects();
  };

  return (
    <div className='space-y-6'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h1 className='text-2xl font-semibold tracking-tight text-[#18181B]'>Projects</h1>
          <p className='mt-1 text-sm text-[#71717A]'>
            Manage your team projects, members, and progress.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)} className='gap-1.5'>
          <Plus className='h-4 w-4' />
          <span>New Project</span>
        </Button>
      </div>

      <form onSubmit={handleSearchSubmit} className='flex gap-2'>
        <div className='relative flex-1 sm:max-w-sm'>
          <Search className='pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#71717A]' />
          <input
            type='text'
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder='Search projects by name...'
            className='w-full rounded-md border border-[#E4E4E7] bg-white py-2 pr-3 pl-9 text-sm text-[#18181B] outline-none focus:border-[#18181B] focus:ring-1 focus:ring-[#18181B]'
          />
        </div>
        <Button type='submit' variant='secondary'>
          Search
        </Button>
        {searchQuery ? (
          <Button
            type='button'
            variant='ghost'
            onClick={() => {
              setSearchInput('');
              setSearchQuery('');
              setPage(1);
            }}
          >
            Clear
          </Button>
        ) : null}
      </form>

      {loading ? (
        <LoadingState message='Loading projects...' />
      ) : error ? (
        <ErrorState message={error} onRetry={loadProjects} />
      ) : projects.length === 0 ? (
        <EmptyState
          title={searchQuery ? 'No matching projects' : 'No projects yet'}
          description={
            searchQuery
              ? `No projects found matching "${searchQuery}".`
              : 'Create your first project to start tracking tasks.'
          }
          action={
            !searchQuery ? (
              <Button onClick={() => setCreateOpen(true)}>Create Project</Button>
            ) : null
          }
        />
      ) : (
        <>
          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            {projects.map((project) => {
              const stats = taskStatsByProject.get(String(project._id)) || { total: 0, done: 0 };
              const pct = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;

              return (
                <Link
                  key={project._id}
                  to={`/projects/${project._id}`}
                  className='flex flex-col justify-between rounded-lg border border-[#E4E4E7] bg-white p-5 transition-colors hover:border-zinc-300'
                >
                  <div>
                    <h2 className='truncate text-base font-semibold text-[#18181B]'>
                      {project.name}
                    </h2>
                    <p className='mt-1 line-clamp-2 text-sm text-[#71717A]'>
                      {project.description || 'No description provided.'}
                    </p>
                  </div>

                  <div className='mt-5 space-y-3'>
                    <div>
                      <div className='flex items-center justify-between text-xs text-[#71717A]'>
                        <span>
                          {stats.total} {stats.total === 1 ? 'task' : 'tasks'}
                        </span>
                        <span>{pct}% complete</span>
                      </div>
                      <div className='mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100'>
                        <div
                          className='h-full rounded-full bg-[#18181B]'
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className='flex items-center justify-between border-t border-[#E4E4E7] pt-3 text-xs text-[#71717A]'>
                      <span className='truncate'>Owner: {project.owner?.name || 'Unknown'}</span>
                      <div className='flex shrink-0 items-center gap-3'>
                        <span className='inline-flex items-center gap-1'>
                          <Users className='h-3.5 w-3.5' />
                          {project.members?.length || 1}
                        </span>
                        <span className='inline-flex items-center gap-1'>
                          <Calendar className='h-3.5 w-3.5' />
                          {formatDate(project.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {pagination.pages > 1 ? (
            <div className='flex items-center justify-between border-t border-[#E4E4E7] pt-4'>
              <p className='text-xs text-[#71717A]'>
                Page {pagination.page} of {pagination.pages} ({pagination.total} total)
              </p>
              <div className='flex items-center gap-2'>
                <Button
                  variant='secondary'
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant='secondary'
                  disabled={page >= pagination.pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </>
      )}

      <ProjectFormModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreateProject}
      />
    </div>
  );
}
