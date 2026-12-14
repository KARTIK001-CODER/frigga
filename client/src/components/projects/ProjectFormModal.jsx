import { useEffect, useState } from 'react';
import Modal from '../Modal.jsx';
import FormInput from '../FormInput.jsx';
import FormTextarea from '../FormTextarea.jsx';
import Button from '../Button.jsx';
import { getApiErrorMessage } from '../../services/api.js';

export default function ProjectFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialProject = null,
}) {
  const isEditing = Boolean(initialProject);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [memberIdsInput, setMemberIdsInput] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setName(initialProject?.name || '');
    setDescription(initialProject?.description || '');
    if (initialProject?.members) {
      const ownerId = String(initialProject.owner?._id || initialProject.owner || '');
      const others = initialProject.members
        .map((m) => String(m._id || m))
        .filter((id) => id && id !== ownerId);
      setMemberIdsInput(others.join(', '));
    } else {
      setMemberIdsInput('');
    }
    setError('');
  }, [isOpen, initialProject]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Project name must be at least 2 characters.');
      return;
    }

    const parsedMembers = memberIdsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: name.trim(),
      description: description.trim(),
    };

    if (parsedMembers.length > 0 || isEditing) {
      payload.members = parsedMembers;
    }

    setSubmitting(true);
    try {
      await onSubmit(payload);
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save project.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Project' : 'Create Project'}
    >
      {error ? (
        <div className='mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700'>
          {error}
        </div>
      ) : null}

      <form className='space-y-4' onSubmit={handleSubmit}>
        <FormInput
          id='project-name'
          label='Project Name'
          placeholder='e.g. SprintDesk Mobile'
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <FormTextarea
          id='project-description'
          label='Description'
          placeholder='Brief summary of project goals...'
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <FormInput
          id='project-members'
          label='Member User IDs (optional)'
          placeholder='Comma-separated MongoDB user IDs'
          value={memberIdsInput}
          onChange={(e) => setMemberIdsInput(e.target.value)}
        />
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
                : 'Create Project'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
