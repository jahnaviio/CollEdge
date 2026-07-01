/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import mongoose from 'mongoose';
import fs from 'fs/promises';
import path from 'path';
import TaskModel, { ITask } from '../models/TaskSchema.ts';
import ActivityLogModel, { IActivityLog } from '../models/ActivityLogSchema.ts';

const DB_FILE_PATH = path.join(process.cwd(), 'data_db.json');

// Check if MongoDB environment variable is set
const MONGODB_URI = process.env.MONGODB_URI;

let mongoConnected = false;

export async function connectDB(): Promise<boolean> {
  if (!MONGODB_URI) {
    console.log('⚠️  No MONGODB_URI found. Running with high-performance file-backed JSON database.');
    await initLocalDB();
    return false;
  }

  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(MONGODB_URI);
    console.log('🚀 Connected to MongoDB Atlas successfully!');
    mongoConnected = true;
    return true;
  } catch (err) {
    console.error('❌ Failed to connect to MongoDB Atlas. Falling back to local file database:', err);
    await initLocalDB();
    mongoConnected = false;
    return false;
  }
}

export function isMongoConnected(): boolean {
  return mongoConnected && mongoose.connection.readyState === 1;
}

// Local DB fallback implementation
interface LocalDBStructure {
  tasks: any[];
  activityLogs: any[];
}

async function initLocalDB() {
  try {
    await fs.access(DB_FILE_PATH);
  } catch {
    // If file doesn't exist, seed with some standard premium starter tasks!
    const starterTasks = [
      {
        _id: 'task_1',
        title: 'Design Premium Dashboard UI',
        description: 'Create a highly polished glassmorphic interface inspired by Linear and Stripe. Focus on micro-interactions and dark mode support.',
        status: 'in_progress',
        priority: 'high',
        category: 'Work',
        tags: ['Design', 'UI/UX', 'Framer Motion'],
        dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], // 2 days from now
        completed: false,
        isFavorite: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        _id: 'task_2',
        title: 'Implement Express REST API Endpoints',
        description: 'Build robust controllers, routes, and models for standard task CRUD operations and live statistics calculation.',
        status: 'completed',
        priority: 'medium',
        category: 'Engineering',
        tags: ['Backend', 'Express', 'MVC'],
        dueDate: new Date().toISOString().split('T')[0], // today
        completed: true,
        isFavorite: false,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        _id: 'task_3',
        title: 'Configure Keyboard Shortcuts',
        description: 'Implement a helpful keyboard shortcut listener (e.g. press \"N\" for new task, \"F\" for filters) to match power-user features of Notion or Linear.',
        status: 'todo',
        priority: 'low',
        category: 'Work',
        tags: ['A11y', 'ReactHooks'],
        dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0], // 5 days from now
        completed: false,
        isFavorite: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        _id: 'task_4',
        title: 'Conduct Mobile Responsiveness Review',
        description: 'Verify smooth collapsing sidebars, touch target sizes, bottom drawer navigation, and fluid layouts for smartphones.',
        status: 'backlog',
        priority: 'high',
        category: 'QA',
        tags: ['Mobile', 'TailwindCSS'],
        dueDate: new Date(Date.now() + 86400000 * 10).toISOString().split('T')[0],
        completed: false,
        isFavorite: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    ];

    const starterLogs = [
      {
        _id: 'log_1',
        action: 'import',
        details: 'System initialized and populated with high-quality starter tasks.',
        timestamp: new Date().toISOString(),
      }
    ];

    await writeLocalData({ tasks: starterTasks, activityLogs: starterLogs });
  }
}

async function readLocalData(): Promise<LocalDBStructure> {
  try {
    const data = await fs.readFile(DB_FILE_PATH, 'utf-8');
    return JSON.parse(data);
  } catch {
    return { tasks: [], activityLogs: [] };
  }
}

async function writeLocalData(data: LocalDBStructure): Promise<void> {
  await fs.writeFile(DB_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

// Database CRUD Actions
export async function dbGetTasks(): Promise<any[]> {
  if (isMongoConnected()) {
    return await TaskModel.find().sort({ createdAt: -1 });
  } else {
    const db = await readLocalData();
    return db.tasks;
  }
}

export async function dbGetTaskById(id: string): Promise<any | null> {
  if (isMongoConnected()) {
    return await TaskModel.findById(id);
  } else {
    const db = await readLocalData();
    return db.tasks.find(t => t._id === id) || null;
  }
}

export async function dbCreateTask(taskData: any): Promise<any> {
  if (isMongoConnected()) {
    const newTask = new TaskModel(taskData);
    return await newTask.save();
  } else {
    const db = await readLocalData();
    const newTask = {
      _id: 'task_' + Math.random().toString(36).substr(2, 9),
      ...taskData,
      completed: taskData.completed || false,
      isFavorite: taskData.isFavorite || false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.tasks.unshift(newTask);
    await writeLocalData(db);
    return newTask;
  }
}

export async function dbUpdateTask(id: string, updateData: any): Promise<any | null> {
  if (isMongoConnected()) {
    return await TaskModel.findByIdAndUpdate(id, updateData, { new: true });
  } else {
    const db = await readLocalData();
    const index = db.tasks.findIndex(t => t._id === id);
    if (index === -1) return null;

    db.tasks[index] = {
      ...db.tasks[index],
      ...updateData,
      updatedAt: new Date().toISOString(),
    };
    await writeLocalData(db);
    return db.tasks[index];
  }
}

export async function dbDeleteTask(id: string): Promise<boolean> {
  if (isMongoConnected()) {
    const result = await TaskModel.findByIdAndDelete(id);
    return !!result;
  } else {
    const db = await readLocalData();
    const initialLength = db.tasks.length;
    db.tasks = db.tasks.filter(t => t._id !== id);
    if (db.tasks.length === initialLength) return false;
    await writeLocalData(db);
    return true;
  }
}

export async function dbGetActivityLogs(): Promise<any[]> {
  if (isMongoConnected()) {
    return await ActivityLogModel.find().sort({ timestamp: -1 }).limit(50);
  } else {
    const db = await readLocalData();
    return db.activityLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 50);
  }
}

export async function dbCreateActivityLog(action: string, details: string, taskId?: string, taskTitle?: string): Promise<any> {
  const logData = {
    action,
    details,
    taskId,
    taskTitle,
    timestamp: new Date().toISOString()
  };

  if (isMongoConnected()) {
    const newLog = new ActivityLogModel(logData);
    return await newLog.save();
  } else {
    const db = await readLocalData();
    const newLog = {
      _id: 'log_' + Math.random().toString(36).substr(2, 9),
      ...logData
    };
    db.activityLogs.unshift(newLog);
    // limit local log size to 100 to prevent bloating
    if (db.activityLogs.length > 100) {
      db.activityLogs = db.activityLogs.slice(0, 100);
    }
    await writeLocalData(db);
    return newLog;
  }
}

export async function dbImportTasks(tasksToImport: any[]): Promise<number> {
  let count = 0;
  if (isMongoConnected()) {
    for (const task of tasksToImport) {
      const { _id, createdAt, updatedAt, ...cleanTask } = task;
      const newTask = new TaskModel(cleanTask);
      await newTask.save();
      count++;
    }
  } else {
    const db = await readLocalData();
    for (const task of tasksToImport) {
      const { _id, ...cleanTask } = task;
      const newTask = {
        _id: 'task_' + Math.random().toString(36).substr(2, 9),
        ...cleanTask,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      db.tasks.unshift(newTask);
      count++;
    }
    await writeLocalData(db);
  }
  return count;
}
