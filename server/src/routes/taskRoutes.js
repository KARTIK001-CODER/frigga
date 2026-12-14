import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
} from '../controllers/taskController.js';
import { createComment, getCommentsByTask } from '../controllers/commentController.js';

const router = Router();

router.use(protect);

router.post('/', createTask);
router.get('/', getTasks);
router.get('/:id', getTaskById);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);
router.get('/:taskId/comments', getCommentsByTask);
router.post('/:taskId/comments', createComment);

export default router;
