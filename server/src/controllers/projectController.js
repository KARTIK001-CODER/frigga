import mongoose from 'mongoose';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import Comment from '../models/Comment.js';
import User from '../models/User.js';
import { createHttpError } from '../utils/httpError.js';

function getId(value) {
  if (!value) return '';
  return String(value._id || value.id || value);
}

export function hasProjectAccess(project, userId) {
  const uid = String(userId);
  if (getId(project.owner) === uid) return true;
  return Array.isArray(project.members) && project.members.some((m) => getId(m) === uid);
}

export function isProjectOwner(project, userId) {
  return getId(project.owner) === String(userId);
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function resolveMemberIds(rawMembers, ownerId) {
  if (rawMembers === undefined) {
    return [ownerId];
  }

  if (!Array.isArray(rawMembers)) {
    throw createHttpError('Members must be an array of user IDs', 400);
  }

  const uniqueIds = [];
  const seen = new Set([String(ownerId)]);
  uniqueIds.push(ownerId);

  const otherIds = [];
  for (const memberId of rawMembers) {
    const idStr = String(memberId || '').trim();
    if (!mongoose.isValidObjectId(idStr)) {
      throw createHttpError(`Invalid member user ID: ${idStr}`, 400);
    }
    if (!seen.has(idStr)) {
      seen.add(idStr);
      uniqueIds.push(idStr);
      otherIds.push(idStr);
    }
  }

  if (otherIds.length > 0) {
    const existingUsers = await User.find({ _id: { $in: otherIds } }).select('_id');
    if (existingUsers.length !== otherIds.length) {
      throw createHttpError('One or more member user IDs do not exist', 400);
    }
  }

  return uniqueIds;
}

export async function createProject(req, res, next) {
  try {
    const { name, description, members } = req.body || {};
    const ownerId = getId(req.user);

    if (typeof name !== 'string' || name.trim().length < 2) {
      return next(createHttpError('Project name must be at least 2 characters', 400));
    }

    if (description !== undefined && typeof description !== 'string') {
      return next(createHttpError('Description must be a string', 400));
    }

    const resolvedMembers = await resolveMemberIds(members, ownerId);

    const project = await Project.create({
      name: name.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      owner: ownerId,
      members: resolvedMembers,
    });

    return res.status(201).json({
      success: true,
      message: 'Project created',
      data: { project },
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return next(createHttpError(err.message, 400));
    }
    return next(err);
  }
}

export async function getProjects(req, res, next) {
  try {
    const userId = getId(req.user);
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

    const filter = {
      $or: [{ owner: userId }, { members: userId }],
    };

    if (search) {
      filter.name = { $regex: escapeRegex(search), $options: 'i' };
    }

    const skip = (page - 1) * limit;
    const [projects, total] = await Promise.all([
      Project.find(filter)
        .populate('owner', 'name email role')
        .populate('members', 'name email role')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit),
      Project.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Projects fetched',
      data: {
        projects,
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

export async function getProjectById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return next(createHttpError('Invalid project ID', 400));
    }

    const project = await Project.findById(id)
      .populate('owner', 'name email role')
      .populate('members', 'name email role');

    if (!project) {
      return next(createHttpError('Project not found', 404));
    }

    const userId = getId(req.user);
    if (!hasProjectAccess(project, userId)) {
      return next(createHttpError('You do not have access to this project', 403));
    }

    return res.status(200).json({
      success: true,
      message: 'Project fetched',
      data: { project },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateProject(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return next(createHttpError('Invalid project ID', 400));
    }

    const project = await Project.findById(id);
    if (!project) {
      return next(createHttpError('Project not found', 404));
    }

    const userId = getId(req.user);
    if (!isProjectOwner(project, userId)) {
      return next(createHttpError('Only the project owner can update this project', 403));
    }

    const { name, description, members } = req.body || {};

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim().length < 2) {
        return next(createHttpError('Project name must be at least 2 characters', 400));
      }
      project.name = name.trim();
    }

    if (description !== undefined) {
      if (typeof description !== 'string') {
        return next(createHttpError('Description must be a string', 400));
      }
      project.description = description.trim();
    }

    if (members !== undefined) {
      project.members = await resolveMemberIds(members, getId(project.owner));
    }

    await project.save();

    return res.status(200).json({
      success: true,
      message: 'Project updated',
      data: { project },
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return next(createHttpError(err.message, 400));
    }
    return next(err);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return next(createHttpError('Invalid project ID', 400));
    }

    const project = await Project.findById(id);
    if (!project) {
      return next(createHttpError('Project not found', 404));
    }

    const userId = getId(req.user);
    if (!isProjectOwner(project, userId)) {
      return next(createHttpError('Only the project owner can delete this project', 403));
    }

    const relatedTasks = await Task.find({ project: project._id }).select('_id');
    const taskIds = relatedTasks.map((t) => t._id);

    if (taskIds.length > 0) {
      await Comment.deleteMany({ task: { $in: taskIds } });
    }
    await Task.deleteMany({ project: project._id });
    await Project.deleteOne({ _id: project._id });

    return res.status(200).json({
      success: true,
      message: 'Project and related tasks/comments deleted',
      data: { deletedProjectId: String(project._id) },
    });
  } catch (err) {
    return next(err);
  }
}
