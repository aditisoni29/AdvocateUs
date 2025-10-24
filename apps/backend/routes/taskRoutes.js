import express from 'express';
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  toggleTaskStatus,
  getTaskStats,
  getPriorityTasks,
} from '../controllers/taskController.js';
import {
  verifyJwt,
  requireRoles,
} from '../middlewares/auth/auth.middleware.js';

const router = express.Router();

// Apply authentication middleware to all routes
router.use(verifyJwt);

// Get all tasks with filtering, searching, and sorting
// Access: All authenticated users (filtered by role)
router.get('/', getTasks);

// Get task statistics
// Access: All authenticated users (filtered by role)
router.get('/stats', getTaskStats);

// Get priority tasks (for dashboard)
// Access: All authenticated users (filtered by role)
router.get('/priority', getPriorityTasks);

// Get a single task by ID
// Access: Task owner, assigned user, or admin/firm
router.get('/:id', getTaskById);

// Create a new task
// Access: All authenticated users
router.post('/', createTask);

// Update a task
// Access: Task owner, assigned user, or admin/firm
router.put('/:id', updateTask);

// Toggle task completion status
// Access: Task owner, assigned user, or admin/firm
router.patch('/:id/toggle', toggleTaskStatus);

// Delete a task
// Access: Task creator or admin/firm
router.delete('/:id', deleteTask);

export default router;
