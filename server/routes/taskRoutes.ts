/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from 'express';
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getDashboardStats,
  getActivityLogs,
  importTasks,
} from '../controllers/taskController.ts';

const router = Router();

// Stats and Log routes
router.get('/stats', getDashboardStats);
router.get('/logs', getActivityLogs);
router.post('/import', importTasks);

// Basic Task CRUD routes
router.route('/')
  .get(getTasks)
  .post(createTask);

router.route('/:id')
  .get(getTaskById)
  .put(updateTask)
  .delete(deleteTask);

export default router;
