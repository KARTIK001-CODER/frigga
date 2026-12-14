import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  createComment,
  deleteComment,
  getCommentsByTask,
} from '../controllers/commentController.js';

const router = Router();

router.use(protect);

router.post('/', createComment);
router.get('/', getCommentsByTask);
router.delete('/:id', deleteComment);

export default router;
