/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response } from 'express';
import {
  dbGetTasks,
  dbGetTaskById,
  dbCreateTask,
  dbUpdateTask,
  dbDeleteTask,
  dbCreateActivityLog,
  dbGetActivityLogs,
  dbImportTasks,
} from '../config/db.ts';

// GET all tasks
export async function getTasks(req: Request, res: Response): Promise<void> {
  try {
    const tasks = await dbGetTasks();
    res.status(200).json({ success: true, count: tasks.length, data: tasks });
  } catch (error: any) {
    console.error('getTasks error:', error);
    res.status(500).json({ success: false, error: 'Server Error retrieving tasks.' });
  }
}

// GET single task by ID
export async function getTaskById(req: Request, res: Response): Promise<void> {
  try {
    const task = await dbGetTaskById(req.params.id);
    if (!task) {
      res.status(404).json({ success: false, error: 'Task not found.' });
      return;
    }
    res.status(200).json({ success: true, data: task });
  } catch (error: any) {
    console.error('getTaskById error:', error);
    res.status(500).json({ success: false, error: 'Server Error retrieving task.' });
  }
}

// POST create task
export async function createTask(req: Request, res: Response): Promise<void> {
  try {
    const { title, description, status, priority, category, tags, dueDate, completed, isFavorite } = req.body;

    // Server-side validation
    if (!title || title.trim() === '') {
      res.status(400).json({ success: false, error: 'Title is required.' });
      return;
    }
    if (title.length > 100) {
      res.status(400).json({ success: false, error: 'Title cannot exceed 100 characters.' });
      return;
    }
    if (!dueDate) {
      res.status(400).json({ success: false, error: 'Due date is required.' });
      return;
    }

    const taskData = {
      title: title.trim(),
      description: description || '',
      status: status || 'todo',
      priority: priority || 'medium',
      category: category || 'Work',
      tags: tags || [],
      dueDate,
      completed: !!completed,
      isFavorite: !!isFavorite,
    };

    const task = await dbCreateTask(taskData);

    // Create activity log
    await dbCreateActivityLog('create', `Created task "${task.title}"`, task._id.toString(), task.title);

    res.status(201).json({ success: true, data: task });
  } catch (error: any) {
    console.error('createTask error:', error);
    res.status(500).json({ success: false, error: 'Server Error creating task.' });
  }
}

// PUT update task
export async function updateTask(req: Request, res: Response): Promise<void> {
  try {
    const { title, description, status, priority, category, tags, dueDate, completed, isFavorite } = req.body;
    const taskId = req.params.id;

    const existingTask = await dbGetTaskById(taskId);
    if (!existingTask) {
      res.status(404).json({ success: false, error: 'Task not found.' });
      return;
    }

    // Server-side validation
    if (title !== undefined && (!title || title.trim() === '')) {
      res.status(400).json({ success: false, error: 'Title cannot be empty.' });
      return;
    }

    const updateData: any = {};
    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;
    if (priority !== undefined) updateData.priority = priority;
    if (category !== undefined) updateData.category = category;
    if (tags !== undefined) updateData.tags = tags;
    if (dueDate !== undefined) updateData.dueDate = dueDate;
    if (completed !== undefined) updateData.completed = !!completed;
    if (isFavorite !== undefined) updateData.isFavorite = !!isFavorite;

    const updatedTask = await dbUpdateTask(taskId, updateData);

    // Create activity log based on differences
    let action: any = 'update';
    let details = `Updated task "${updatedTask.title}"`;

    if (completed !== undefined && completed !== existingTask.completed) {
      action = completed ? 'complete' : 'uncomplete';
      details = completed
        ? `Completed task "${updatedTask.title}"`
        : `Marked task "${updatedTask.title}" as active`;
    } else if (isFavorite !== undefined && isFavorite !== existingTask.isFavorite) {
      action = isFavorite ? 'favorite' : 'unfavorite';
      details = isFavorite
        ? `Favorited task "${updatedTask.title}"`
        : `Unfavorited task "${updatedTask.title}"`;
    }

    await dbCreateActivityLog(action, details, updatedTask._id.toString(), updatedTask.title);

    res.status(200).json({ success: true, data: updatedTask });
  } catch (error: any) {
    console.error('updateTask error:', error);
    res.status(500).json({ success: false, error: 'Server Error updating task.' });
  }
}

// DELETE task
export async function deleteTask(req: Request, res: Response): Promise<void> {
  try {
    const taskId = req.params.id;
    const task = await dbGetTaskById(taskId);
    if (!task) {
      res.status(404).json({ success: false, error: 'Task not found.' });
      return;
    }

    await dbDeleteTask(taskId);

    // Create activity log
    await dbCreateActivityLog('delete', `Deleted task "${task.title}"`, taskId, task.title);

    res.status(200).json({ success: true, message: 'Task deleted successfully.' });
  } catch (error: any) {
    console.error('deleteTask error:', error);
    res.status(500).json({ success: false, error: 'Server Error deleting task.' });
  }
}

// GET activity logs
export async function getActivityLogs(req: Request, res: Response): Promise<void> {
  try {
    const logs = await dbGetActivityLogs();
    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (error: any) {
    console.error('getActivityLogs error:', error);
    res.status(500).json({ success: false, error: 'Server Error retrieving activity logs.' });
  }
}

// GET dashboard statistics
export async function getDashboardStats(req: Request, res: Response): Promise<void> {
  try {
    const tasks = await dbGetTasks();
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;

    // Overdue logic: not completed and due date is strictly before today (ignoring hours)
    const todayStr = new Date().toISOString().split('T')[0];
    const overdue = tasks.filter(t => !t.completed && t.dueDate < todayStr).length;

    const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    // By category
    const categoryMap: Record<string, number> = {};
    tasks.forEach(t => {
      const cat = t.category || 'Other';
      categoryMap[cat] = (categoryMap[cat] || 0) + 1;
    });
    const byCategory = Object.keys(categoryMap).map(name => ({
      name,
      value: categoryMap[name],
    }));

    // By priority
    const priorityMap: Record<string, number> = { low: 0, medium: 0, high: 0, urgent: 0 };
    tasks.forEach(t => {
      const p = t.priority || 'medium';
      priorityMap[p] = (priorityMap[p] || 0) + 1;
    });
    const byPriority = Object.keys(priorityMap).map(name => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value: priorityMap[name],
    }));

    // Weekly Productivity Activity (last 7 days)
    const weeklyActivity = [];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dayName = days[date.getDay()];
      const dateStr = date.toISOString().split('T')[0];

      // Count tasks completed on this day or created on this day
      // For local fallback or standard, check updatedAt / createdAt
      const completedOnDay = tasks.filter(t => {
        if (!t.completed) return false;
        const compDate = t.updatedAt ? t.updatedAt.split('T')[0] : '';
        return compDate === dateStr;
      }).length;

      const createdOnDay = tasks.filter(t => {
        const createDate = t.createdAt ? t.createdAt.split('T')[0] : '';
        return createDate === dateStr;
      }).length;

      weeklyActivity.push({
        name: dayName,
        completed: completedOnDay,
        created: createdOnDay,
      });
    }

    res.status(200).json({
      success: true,
      data: {
        total,
        completed,
        pending,
        overdue,
        completionPercentage,
        byCategory,
        byPriority,
        weeklyActivity,
      },
    });
  } catch (error: any) {
    console.error('getDashboardStats error:', error);
    res.status(500).json({ success: false, error: 'Server Error calculating dashboard stats.' });
  }
}

// POST import multiple tasks
export async function importTasks(req: Request, res: Response): Promise<void> {
  try {
    const { tasks } = req.body;
    if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
      res.status(400).json({ success: false, error: 'A valid array of tasks is required for importing.' });
      return;
    }

    // Filter valid tasks to import
    const validTasks = tasks.filter(t => t.title && t.dueDate);
    if (validTasks.length === 0) {
      res.status(400).json({ success: false, error: 'No tasks with valid titles and due dates were found.' });
      return;
    }

    const count = await dbImportTasks(validTasks);

    // Create activity log
    await dbCreateActivityLog('import', `Imported ${count} tasks successfully from CSV`, undefined, undefined);

    res.status(200).json({ success: true, count, message: `Successfully imported ${count} tasks.` });
  } catch (error: any) {
    console.error('importTasks error:', error);
    res.status(500).json({ success: false, error: 'Server Error importing tasks.' });
  }
}
