import { useEffect, useMemo, useState } from 'react';
import Modal from '../Modal.jsx';
import FormInput from '../FormInput.jsx';
import FormTextarea from '../FormTextarea.jsx';
import FormSelect from '../FormSelect.jsx';
import Button from '../Button.jsx';
import { getApiErrorMessage } from '../../services/api.js';
import { toDateInputValue } from '../../utils/format.js';

export default function TaskFormModal({
  isOpen,
  onClose,
  onSubmit,
  projects = [],
  initialTask = null,
}) {
  const isEditing = Boolean(initialTask);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [priority, setPriority] = useState('medium');
  const [status, setStatus] = useState('todo');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setTitle(initialTask?.title || '');
    setDescription(initialTask?.description || '');
    const initProjId = String(initialTask?.project?._id || initialTask?.project || projects[0]?._id || '');
    setProjectId(initProjId);
    setAssigneeId(String(initialTask?.assignee?._id || initialTask?.assignee || ''));
    setPriority(initialTask?.priority || 'medium');
    setStatus(initialTask?.status || 'todo');
    setDueDate(toDateInputValue(initialTask?.dueDate));
    setError('');
  }, [isOpen, initialTask, projects]);

  const eligibleMembers = useMemo(() => {
    const proj = projects.find((p) => String(p._id) === String(projectId));
    if (!proj) return [];
    const seen = new Set();
    const members = [];
    const candidates = [proj.owner, ...(proj.members || [])].filter(Boolean);
    for (const m of candidates) {
      const id = String(m._id || m);
      if (!seen.has(id)) {
        seen.add(id);
        members.push({ id, name: m.name || id });
      }
    }
    return members;
  }, [projects, projectId]);

  const handleProjectChange = (newProjectId) => {
    setProjectId(newProjectId);
    setAssigneeId('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (title.trim().length < 2) {
      setError('Task title must be at least 2 characters.');
      return;
    }
    if (!projectId) {
      setError('Please select a project.');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      priority,
      status,
      assignee: assigneeId || null,
      dueDate: dueDate || null,
    };

    if (!isEditing) {
      payload.project = projectId;
    }

    setSubmitting(true);
    try {
      await onSubmit(payload);
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save task.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Task' : 'Create Task'}
    >
      {error ? (
        <div className='mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700'>
          {error}
        </div>
      ) : null}

      <form className='space-y-4' onSubmit={handleSubmit}>
        <FormInput
          id='task-title'
          label='Task Title'
          placeholder='e.g. Implement JWT refresh flow'
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <FormTextarea
          id='task-description'
          label='Description'
          placeholder='Add details, acceptance criteria, or links...'
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className='grid gap-4 sm:grid-cols-2'>
          <FormSelect
            id='task-project'
            label='Project'
            value={projectId}
            onChange={(e) => handleProjectChange(e.target.value)}
            disabled={isEditing}
            required
          >
            <option value=''>Select a project</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </FormSelect>

          <FormSelect
            id='task-assignee'
            label='Assignee'
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
          >
            <option value=''>Unassigned</option>
            {eligibleMembers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </FormSelect>
        </div>

        <div className='grid gap-4 sm:grid-cols-3'>
          <FormSelect
            id='task-priority'
            label='Priority'
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value='low'>Low</option>
            <option value='medium'>Medium</option>
            <option value='high'>High</option>
            <option value='urgent'>Urgent</option>
          </FormSelect>

          <FormSelect
            id='task-status'
            label='Status'
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value='todo'>To Do</option>
            <option value='in_progress'>In Progress</option>
            <option value='in_review'>In Review</option>
            <option value='done'>Done</option>
          </FormSelect>

          <FormInput
            id='task-due-date'
            label='Due Date'
            type='date'
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>

        <div className='flex items-center justify-end gap-2 pt-2'>
          <Button type='button' variant='secondary' onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type='submit' disabled={submitting}>
            {submitting
              ? isEditing
                ? 'Saving...'
                : 'Creating...'
              : isEditing
                ? 'Save Changes'
                : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
