import mongoose from 'mongoose';
import { Task } from '../models/Task.js';
import { ROLES } from '../config/constants.js';
import { requireProjectAccess } from '../middleware/projectAuth.js';
import { errorResponse } from '../utils/apiResponse.js';
import { Router } from 'express';
import {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  moveTask,
  deleteTask,
  getTaskComments,
  addTaskComment,
  toggleChecklistItem,
  addChecklistItem,
  removeChecklistItem
} from '../controllers/taskController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createTaskSchema,
  updateTaskSchema,
  moveTaskSchema,
  commentSchema,
  checklistSchema
} from '../validators/taskValidators.js';

const router = Router();

router.use(authenticate);

router.get('/', getTasks);
router.post('/', validate(createTaskSchema), requireProjectAccess(ROLES.TEAM_MEMBER), createTask);

router.use('/:taskId', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.taskId)) return errorResponse(res, 'Invalid task ID', 400);
    const task = await Task.findById(req.params.taskId).select('project').lean();
    if (!task) return errorResponse(res, 'Task not found', 404);
    const minimumRole = req.method === 'GET' || req.method === 'HEAD' ? ROLES.VIEWER : ROLES.TEAM_MEMBER;
    return requireProjectAccess(minimumRole, () => task.project)(req, res, next);
  } catch (error) {
    next(error);
  }
});

router.get('/:taskId', getTaskById);
router.patch('/:taskId', validate(updateTaskSchema), updateTask);
router.patch('/:taskId/move', validate(moveTaskSchema), moveTask);
router.delete('/:taskId', deleteTask);

router.get('/:taskId/comments', getTaskComments);
router.post('/:taskId/comments', validate(commentSchema), addTaskComment);

router.post('/:taskId/checklist', validate(checklistSchema), addChecklistItem);
router.patch('/:taskId/checklist/:itemId/toggle', toggleChecklistItem);
router.delete('/:taskId/checklist/:itemId', removeChecklistItem);

export default router;
