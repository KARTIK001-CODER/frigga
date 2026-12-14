import mongoose from 'mongoose';
import Task, { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import Project from '../models/Project.js';
import Comment from '../models/Comment.js';
import { createHttpError } from '../utils/httpError.js';
import { hasProjectAccess, isProjectOwner } from './projectController.js';

function getId(value) {
  if (!value) return '';
  return String(value._id || value.id || value);
}

function validateAssigneeInProject(project, assigneeId) {
  if (!mongoose.isValidObjectId(assigneeId)) {
    throw createHttpError('Invalid assignee user ID', 400);
  }
  if (!hasProjectAccess(project, assigneeId)) {
    throw createHttpError('Assignee must be a member or owner of the project', 400);
  }
}

export async function createTask(req, res, next) {
  try {
    const { title, description, project: projectId, assignee, status, priority, dueDate } = req.body || {};
    const userId = getId(req.user);

    if (typeof title !== 'string' || title.trim().length < 2) {
      return next(createHttpError('Task title must be at least 2 characters', 400));
    }

    if (!mongoose.isValidObjectId(projectId)) {
      return next(createHttpError('Valid project ID is required', 400));
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return next(createHttpError('Project not found', 404));
    }

    if (!hasProjectAccess(project, userId)) {
      return next(createHttpError('You do not have access to this project', 403));
    }

    if (status !== undefined && !TASK_STATUSES.includes(status)) {
      return next(createHttpError(`Status must be one of: ${TASK_STATUSES.join(', ')}`, 400));
    }

    if (priority !== undefined && !TASK_PRIORITIES.includes(priority)) {
      return next(createHttpError(`Priority must be one of: ${TASK_PRIORITIES.join(', ')}`, 400));
    }

    if (assignee) {
      validateAssigneeInProject(project, assignee);
    }

    const task = await Task.create({
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      project: project._id,
      assignee: assignee || null,
      createdBy: userId,
      status: status || 'todo',
      priority: priority || 'medium',
      dueDate: dueDate || null,
    });

    return res.status(201).json({
      success: true,
      message: 'Task created',
      data: { task },
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return next(createHttpError(err.message, 400));
    }
    return next(err);
  }
}

export async function getTasks(req, res, next) {
  try {
    const userId = getId(req.user);
    const { project: projectId, status, priority, assignee, search } = req.query;
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));

    const filter = {};

    if (projectId) {
      if (!mongoose.isValidObjectId(projectId)) {
        return next(createHttpError('Invalid project ID', 400));
      }
      const project = await Project.findById(projectId);
      if (!project) {
        return next(createHttpError('Project not found', 404));
      }
      if (!hasProjectAccess(project, userId)) {
        return next(createHttpError('You do not have access to this project', 403));
      }
      filter.project = projectId;
    } else {
      const accessibleProjects = await Project.find({
        $or: [{ owner: userId }, { members: userId }],
      }).select('_id');
      filter.project = { $in: accessibleProjects.map((p) => p._id) };
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignee) {
      if (!mongoose.isValidObjectId(assignee)) {
        return next(createHttpError('Invalid assignee ID', 400));
      }
      filter.assignee = assignee;
    }
    if (typeof search === 'string' && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.title = { $regex: escaped, $options: 'i' };
    }

    const skip = (page - 1) * limit;
    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate('project', 'name')
        .populate('assignee', 'name email')
        .populate('createdBy', 'name email')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit),
      Task.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Tasks fetched',
      data: {
        tasks,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit) || 1,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getTaskById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return next(createHttpError('Invalid task ID', 400));
    }

    const task = await Task.findById(id)
      .populate('project', 'name')
      .populate('assignee', 'name email')
      .populate('createdBy', 'name email');

    if (!task) {
      return next(createHttpError('Task not found', 404));
    }

    const project = await Project.findById(task.project);
    if (!project || !hasProjectAccess(project, getId(req.user))) {
      return next(createHttpError('You do not have access to this task', 403));
    }

    return res.status(200).json({
      success: true,
      message: 'Task fetched',
      data: { task },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateTask(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return next(createHttpError('Invalid task ID', 400));
    }

    const task = await Task.findById(id);
    if (!task) {
      return next(createHttpError('Task not found', 404));
    }

    const project = await Project.findById(task.project);
    if (!project || !hasProjectAccess(project, getId(req.user))) {
      return next(createHttpError('You do not have access to this task', 403));
    }

    const { title, description, status, priority, assignee, dueDate } = req.body || {};

    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim().length < 2) {
        return next(createHttpError('Task title must be at least 2 characters', 400));
      }
      task.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== 'string') {
        return next(createHttpError('Description must be a string', 400));
      }
      task.description = description.trim();
    }

    if (status !== undefined) {
      if (!TASK_STATUSES.includes(status)) {
        return next(createHttpError(`Status must be one of: ${TASK_STATUSES.join(', ')}`, 400));
      }
      task.status = status;
    }

    if (priority !== undefined) {
      if (!TASK_PRIORITIES.includes(priority)) {
        return next(createHttpError(`Priority must be one of: ${TASK_PRIORITIES.join(', ')}`, 400));
      }
      task.priority = priority;
    }

    if (assignee !== undefined) {
      if (assignee === null || assignee === '') {
        task.assignee = null;
      } else {
        validateAssigneeInProject(project, assignee);
        task.assignee = assignee;
      }
    }

    if (dueDate !== undefined) {
      task.dueDate = dueDate || null;
    }

    await task.save();

    return res.status(200).json({
      success: true,
      message: 'Task updated',
      data: { task },
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return next(createHttpError(err.message, 400));
    }
    return next(err);
  }
}

export async function deleteTask(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return next(createHttpError('Invalid task ID', 400));
    }

    const task = await Task.findById(id);
    if (!task) {
      return next(createHttpError('Task not found', 404));
    }

    const project = await Project.findById(task.project);
    const userId = getId(req.user);
    if (!project || !hasProjectAccess(project, userId)) {
      return next(createHttpError('You do not have access to this task', 403));
    }

    if (getId(task.createdBy) !== userId && !isProjectOwner(project, userId)) {
      return next(createHttpError('Only the task creator or project owner can delete this task', 403));
    }

    await Comment.deleteMany({ task: task._id });
    await Task.deleteOne({ _id: task._id });

    return res.status(200).json({
      success: true,
      message: 'Task deleted',
      data: { deletedTaskId: String(task._id) },
    });
  } catch (err) {
    return next(err);
  }
}
