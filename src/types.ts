/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Task {
  _id: string;
  title: string;
  description: string;
  status: 'backlog' | 'todo' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
  tags: string[];
  dueDate: string;
  completed: boolean;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLog {
  _id: string;
  taskId?: string;
  taskTitle?: string;
  action: 'create' | 'update' | 'delete' | 'complete' | 'uncomplete' | 'duplicate' | 'favorite' | 'unfavorite' | 'import';
  details: string;
  timestamp: string;
}

export interface DashboardStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  completionPercentage: number;
  byCategory: { name: string; value: number }[];
  byPriority: { name: string; value: number }[];
  weeklyActivity: { name: string; completed: number; created: number }[];
}
