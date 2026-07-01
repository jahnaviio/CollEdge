/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Task, ActivityLog, DashboardStats } from '../types.ts';

const API_BASE = '/api/tasks';

export async function fetchTasks(): Promise<Task[]> {
  const response = await fetch(API_BASE);
  if (!response.ok) {
    throw new Error('Failed to retrieve tasks');
  }
  const result = await response.json();
  return result.data;
}

export async function fetchTaskById(id: string): Promise<Task> {
  const response = await fetch(`${API_BASE}/${id}`);
  if (!response.ok) {
    throw new Error('Failed to retrieve task');
  }
  const result = await response.json();
  return result.data;
}

export async function createTaskApi(taskData: Omit<Task, '_id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
  const response = await fetch(API_BASE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(taskData),
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Failed to create task');
  }
  const result = await response.json();
  return result.data;
}

export async function updateTaskApi(id: string, updateData: Partial<Task>): Promise<Task> {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(updateData),
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Failed to update task');
  }
  const result = await response.json();
  return result.data;
}

export async function deleteTaskApi(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete task');
  }
}

export async function fetchDashboardStatsApi(): Promise<DashboardStats> {
  const response = await fetch(`${API_BASE}/stats`);
  if (!response.ok) {
    throw new Error('Failed to fetch dashboard statistics');
  }
  const result = await response.json();
  return result.data;
}

export async function fetchActivityLogsApi(): Promise<ActivityLog[]> {
  const response = await fetch(`${API_BASE}/logs`);
  if (!response.ok) {
    throw new Error('Failed to fetch activity logs');
  }
  const result = await response.json();
  return result.data;
}

export async function importTasksApi(tasks: Omit<Task, '_id' | 'createdAt' | 'updatedAt'>[]): Promise<{ success: boolean; count: number }> {
  const response = await fetch(`${API_BASE}/import`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ tasks }),
  });
  if (!response.ok) {
    throw new Error('Failed to import tasks');
  }
  return await response.json();
}
