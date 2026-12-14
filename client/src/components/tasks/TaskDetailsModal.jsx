import { useCallback, useEffect, useState } from 'react';
import { Edit2, MessageSquare, Send, Trash2 } from 'lucide-react';
import Modal from '../Modal.jsx';
import Badge from '../Badge.jsx';
import Button from '../Button.jsx';
import FormTextarea from '../FormTextarea.jsx';
import LoadingState from '../LoadingState.jsx';
import ConfirmDialog from '../ConfirmDialog.jsx';
import {
  createTaskComment,
  deleteComment,
  getTaskComments,
} from '../../services/commentService.js';
import { getApiErrorMessage } from '../../services/api.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.js';
import { formatDate, PRIORITY_LABELS, STATUS_LABELS } from '../../utils/format.js';

export default function TaskDetailsModal({
  task,
  projectOwnerId = '',
  isOpen,
  onClose,
  onEdit,
  onRequestDelete,
}) {
  const { user } = useAuth();
  const toast = useToast();

  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsError, setCommentsError] = useState('');
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState(null);
  const [deletingComment, setDeletingComment] = useState(false);

  const loadComments = useCallback(async () => {
    if (!task?._id) return;
    setCommentsLoading(true);
    setCommentsError('');
    try {
      const data = await getTaskComments(task._id);
      setComments(data || []);
    } catch (err) {
      setCommentsError(getApiErrorMessage(err, 'Failed to load comments.'));
    } finally {
      setCommentsLoading(false);
    }
  }, [task?._id]);

  useEffect(() => {
    if (isOpen && task?._id) {
      setNewComment('');
      loadComments();
    }
  }, [isOpen, task?._id, loadComments]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) {
      toast.error('Comment cannot be empty.');
      return;
    }

    setSubmittingComment(true);
    try {
      await createTaskComment(task._id, newComment.trim());
      setNewComment('');
      toast.success('Comment added.');
      await loadComments();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to add comment.'));
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async () => {
    if (!commentToDelete) return;
    setDeletingComment(true);
    try {
      await deleteComment(commentToDelete._id);
      toast.success('Comment deleted.');
      setCommentToDelete(null);
      await loadComments();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'You are not permitted to delete this comment.'));
    } finally {
      setDeletingComment(false);
    }
  };

  if (!task) return null;

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title='Task Details' maxWidth='max-w-2xl'>
        <div className='space-y-6'>
          <div className='flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between'>
            <div>
              <h3 className='text-lg font-semibold text-[#18181B]'>{task.title}</h3>
              <p className='mt-1 text-sm text-[#71717A]'>
                {task.description || 'No description provided.'}
              </p>
            </div>
            <div className='flex shrink-0 items-center gap-2'>
              <Button variant='secondary' onClick={() => onEdit(task)} className='gap-1.5'>
                <Edit2 className='h-3.5 w-3.5' />
                <span>Edit</span>
              </Button>
              <Button
                variant='secondary'
                onClick={() => onRequestDelete(task)}
                className='gap-1.5 text-red-600 hover:bg-red-50'
              >
                <Trash2 className='h-3.5 w-3.5' />
                <span>Delete</span>
              </Button>
            </div>
          </div>

          <div className='grid grid-cols-2 gap-4 rounded-md border border-[#E4E4E7] bg-[#FAFAF9] p-4 text-sm sm:grid-cols-3'>
            <div>
              <p className='text-xs text-[#71717A]'>Project</p>
              <p className='mt-0.5 font-medium text-[#18181B]'>
                {task.project?.name || 'Project'}
              </p>
            </div>
            <div>
              <p className='text-xs text-[#71717A]'>Assignee</p>
              <p className='mt-0.5 font-medium text-[#18181B]'>
                {task.assignee?.name || 'Unassigned'}
              </p>
            </div>
            <div>
              <p className='text-xs text-[#71717A]'>Status</p>
              <div className='mt-1'>
                <Badge tone={task.status}>{STATUS_LABELS[task.status] || task.status}</Badge>
              </div>
            </div>
            <div>
              <p className='text-xs text-[#71717A]'>Priority</p>
              <div className='mt-1'>
                <Badge tone={task.priority}>
                  {PRIORITY_LABELS[task.priority] || task.priority}
                </Badge>
              </div>
            </div>
            <div>
              <p className='text-xs text-[#71717A]'>Due Date</p>
              <p className='mt-0.5 font-medium text-[#18181B]'>{formatDate(task.dueDate)}</p>
            </div>
            <div>
              <p className='text-xs text-[#71717A]'>Created</p>
              <p className='mt-0.5 font-medium text-[#18181B]'>{formatDate(task.createdAt)}</p>
            </div>
          </div>

          {/* Comments section */}
          <div className='border-t border-[#E4E4E7] pt-5'>
            <h4 className='mb-3 flex items-center gap-2 text-sm font-semibold text-[#18181B]'>
              <MessageSquare className='h-4 w-4 text-[#71717A]' />
              <span>Comments ({comments.length})</span>
            </h4>

            {commentsLoading ? (
              <LoadingState message='Loading comments...' />
            ) : commentsError ? (
              <p className='text-sm text-red-600'>{commentsError}</p>
            ) : comments.length === 0 ? (
              <p className='text-sm text-[#71717A]'>No comments yet. Start the discussion below.</p>
            ) : (
              <div className='mb-4 max-h-60 space-y-3 overflow-y-auto pr-1'>
                {comments.map((comment) => {
                  const authorId = String(comment.author?._id || comment.author || '');
                  const currentUserId = user ? String(user._id) : '';
                  const canDelete =
                    Boolean(currentUserId) &&
                    (authorId === currentUserId || String(projectOwnerId) === currentUserId);

                  return (
                    <div
                      key={comment._id}
                      className='rounded-md border border-[#E4E4E7] bg-white p-3'
                    >
                      <div className='flex items-center justify-between gap-2'>
                        <span className='text-xs font-medium text-[#18181B]'>
                          {comment.author?.name || 'Team member'}
                        </span>
                        <div className='flex items-center gap-2'>
                          <span className='text-xs text-[#71717A]'>
                            {formatDate(comment.createdAt)}
                          </span>
                          {canDelete ? (
                            <button
                              type='button'
                              onClick={() => setCommentToDelete(comment)}
                              aria-label='Delete comment'
                              className='rounded p-1 text-[#71717A] hover:bg-red-50 hover:text-red-600'
                            >
                              <Trash2 className='h-3.5 w-3.5' />
                            </button>
                          ) : null}
                        </div>
                      </div>
                      <p className='mt-1.5 whitespace-pre-wrap text-sm text-[#18181B]'>
                        {comment.content}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            <form onSubmit={handleAddComment} className='mt-4 space-y-2'>
              <FormTextarea
                id='new-comment'
                rows={2}
                placeholder='Write a comment...'
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />
              <div className='flex justify-end'>
                <Button type='submit' disabled={submittingComment} className='gap-1.5'>
                  <Send className='h-3.5 w-3.5' />
                  <span>{submittingComment ? 'Posting...' : 'Add Comment'}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(commentToDelete)}
        onClose={() => setCommentToDelete(null)}
        onConfirm={handleDeleteComment}
        title='Delete Comment'
        message='Are you sure you want to delete this comment?'
        loading={deletingComment}
      />
    </>
  );
}
