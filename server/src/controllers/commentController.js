import mongoose from 'mongoose';
import Comment from '../models/Comment.js';
import Task from '../models/Task.js';
import Project from '../models/Project.js';
import { createHttpError } from '../utils/httpError.js';
import { hasProjectAccess, isProjectOwner } from './projectController.js';

function getId(value) {
  if (!value) return '';
  return String(value._id || value.id || value);
}

export async function createComment(req, res, next) {
  try {
    const taskId = req.params.taskId || req.body?.task;
    const { content } = req.body || {};
    const userId = getId(req.user);

    if (!mongoose.isValidObjectId(taskId)) {
      return next(createHttpError('Valid task ID is required', 400));
    }

    if (typeof content !== 'string' || !content.trim()) {
      return next(createHttpError('Comment content is required', 400));
    }

    const task = await Task.findById(taskId);
    if (!task) {
      return next(createHttpError('Task not found', 404));
    }

    const project = await Project.findById(task.project);
    if (!project || !hasProjectAccess(project, userId)) {
      return next(createHttpError('You do not have access to this task', 403));
    }

    const comment = await Comment.create({
      task: task._id,
      author: userId,
      content: content.trim(),
    });

    return res.status(201).json({
      success: true,
      message: 'Comment added',
      data: { comment },
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return next(createHttpError(err.message, 400));
    }
    return next(err);
  }
}

export async function getCommentsByTask(req, res, next) {
  try {
    const taskId = req.params.taskId || req.query.task;
    const userId = getId(req.user);

    if (!mongoose.isValidObjectId(taskId)) {
      return next(createHttpError('Valid task query parameter is required', 400));
    }

    const task = await Task.findById(taskId);
    if (!task) {
      return next(createHttpError('Task not found', 404));
    }

    const project = await Project.findById(task.project);
    if (!project || !hasProjectAccess(project, userId)) {
      return next(createHttpError('You do not have access to this task', 403));
    }

    const comments = await Comment.find({ task: taskId })
      .populate('author', 'name email')
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      message: 'Comments fetched',
      data: { comments },
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteComment(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return next(createHttpError('Invalid comment ID', 400));
    }

    const comment = await Comment.findById(id);
    if (!comment) {
      return next(createHttpError('Comment not found', 404));
    }

    const task = await Task.findById(comment.task);
    const project = task ? await Project.findById(task.project) : null;
    const userId = getId(req.user);

    if (!project || !hasProjectAccess(project, userId)) {
      return next(createHttpError('You do not have access to this comment', 403));
    }

    if (getId(comment.author) !== userId && !isProjectOwner(project, userId)) {
      return next(createHttpError('Only the comment author or project owner can delete this comment', 403));
    }

    await Comment.deleteOne({ _id: comment._id });

    return res.status(200).json({
      success: true,
      message: 'Comment deleted',
      data: { deletedCommentId: String(comment._id) },
    });
  } catch (err) {
    return next(err);
  }
}
