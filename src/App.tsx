/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  Search,
  CheckSquare,
  AlertCircle,
  HelpCircle,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

import Sidebar from './components/Sidebar.tsx';
import DashboardStatsPanel from './components/DashboardStats.tsx';
import TaskCard from './components/TaskCard.tsx';
import TaskFilters from './components/TaskFilters.tsx';
import TaskModal from './components/TaskModal.tsx';
import AnalyticsCharts from './components/AnalyticsCharts.tsx';
import ActivityFeed from './components/ActivityFeed.tsx';
import SettingsPanel from './components/SettingsPanel.tsx';
import ToastContainer, { ToastMessage } from './components/Toast.tsx';
import KeyboardShortcutsHelp from './components/KeyboardShortcutsHelp.tsx';

import { Task, ActivityLog, DashboardStats } from './types.ts';
import {
  fetchTasks,
  createTaskApi,
  updateTaskApi,
  deleteTaskApi,
  fetchDashboardStatsApi,
  fetchActivityLogsApi,
  importTasksApi,
} from './services/api.ts';

export default function App() {
  // --- 1. CORE STATES ---
  const [currentTab, setTab] = useState<string>('dashboard');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    completed: 0,
    pending: 0,
    overdue: 0,
    completionPercentage: 0,
    byCategory: [],
    byPriority: [],
    weeklyActivity: [],
  });

  // Theme, collapsed, profile states
  const [isDark, setIsDark] = useState<boolean>(() => {
    return localStorage.getItem('theme') === 'dark' || 
      (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });
  const [isCollapsed, setCollapsed] = useState<boolean>(false);
  const [userName, setUserName] = useState<string>(() => localStorage.getItem('user_name') || 'Productivity Champ');
  const [userEmail, setUserEmail] = useState<string>(() => localStorage.getItem('user_email') || 'champ@tasktracker.io');

  // Loading, Toast, Dialog, Particle triggers
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isMongo, setIsMongo] = useState<boolean>(false);
  const [confettiWave, setConfettiWave] = useState<{ id: number; x: number; y: number }[]>([]);

  // Search filter options
  const [filters, setFilters] = useState({
    search: '',
    category: 'All',
    status: 'all',
    priority: 'all',
    sortBy: 'newest',
  });
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    return (localStorage.getItem('view_mode') as 'grid' | 'list') || 'grid';
  });

  // --- 2. EFFECT HOOKS ---
  // Apply visual theme class
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  // Sync profile values to local storage
  useEffect(() => {
    localStorage.setItem('user_name', userName);
    localStorage.setItem('user_email', userEmail);
  }, [userName, userEmail]);

  // Sync layout viewmode
  useEffect(() => {
    localStorage.setItem('view_mode', viewMode);
  }, [viewMode]);

  // Fetch initial core data
  const loadWorkspaceData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const [tasksList, calculatedStats, recentLogs, healthRes] = await Promise.all([
        fetchTasks(),
        fetchDashboardStatsApi(),
        fetchActivityLogsApi(),
        fetch('/api/health').then((r) => r.json()).catch(() => null),
      ]);

      setTasks(tasksList);
      setStats(calculatedStats);
      setLogs(recentLogs);

      if (healthRes) {
        // Detect if Mongo Atlas is connected based on a header or custom logic (e.g., if there are string IDs of length 24)
        const hasMongoIds = tasksList.some((t) => t._id.length === 24);
        setIsMongo(hasMongoIds);
      }
    } catch (err: any) {
      console.error(err);
      triggerToast('Could not fetch server data. Using local session fallback.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspaceData();
  }, []);

  // --- 3. KEYBOARD SHORTCUTS INTERCEPTOR ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid firing hotkeys when typing in forms, inputs or textareas
      const activeEl = document.activeElement?.tagName.toLowerCase();
      if (activeEl === 'input' || activeEl === 'textarea' || activeEl === 'select') {
        if (e.key === 'Escape') {
          (document.activeElement as HTMLElement).blur();
        }
        return;
      }

      // Sidebar collapse toggle: Command + B or Control + B
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setCollapsed((prev) => !prev);
        return;
      }

      switch (e.key.toLowerCase()) {
        case 'n':
          e.preventDefault();
          setEditingTask(null);
          setIsCreateOpen(true);
          break;
        case 'f':
          e.preventDefault();
          const searchInp = document.getElementById('task-search-input');
          searchInp?.focus();
          break;
        case 'd':
          e.preventDefault();
          setTab('dashboard');
          break;
        case 't':
          e.preventDefault();
          setTab('tasks');
          break;
        case 'a':
          e.preventDefault();
          setTab('analytics');
          break;
        case 's':
          e.preventDefault();
          setTab('settings');
          break;
        case 'escape':
          e.preventDefault();
          setIsCreateOpen(false);
          setIsShortcutsOpen(false);
          setEditingTask(null);
          break;
        case '?':
          e.preventDefault();
          setIsShortcutsOpen(true);
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // --- 4. DATA SYNCRONIZATION METHODS ---
  const triggerToast = (message: string, type: 'success' | 'error' | 'info' | 'completion') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Create or Edit Action
  const handleCreateOrUpdateTask = async (taskPayload: any) => {
    try {
      if (taskPayload._id) {
        // Edit Mode
        const updated = await updateTaskApi(taskPayload._id, taskPayload);
        triggerToast(`Task "${updated.title}" updated successfully`, 'success');
      } else {
        // Create Mode
        const created = await createTaskApi(taskPayload);
        triggerToast(`Task "${created.title}" created successfully`, 'success');
      }
      await loadWorkspaceData(true); // Silent reload
    } catch (err: any) {
      console.error(err);
      triggerToast(err.message || 'Failed to save task payload', 'error');
      throw err;
    }
  };

  // Update specific fields (complete / favorite)
  const handleUpdateTaskFields = async (id: string, updates: Partial<Task>) => {
    // Optimistic UI updates
    const originalTasks = [...tasks];
    setTasks((prev) =>
      prev.map((t) => (t._id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t))
    );

    try {
      const updated = await updateTaskApi(id, updates);

      // Trigger visual confetti burst on task completion
      if (updates.completed === true) {
        triggerConfettiBurst();
        triggerToast(`Completed task: "${updated.title}"! Excellent job.`, 'completion');
      } else if (updates.completed === false) {
        triggerToast(`Task active: "${updated.title}"`, 'info');
      } else if (updates.isFavorite !== undefined) {
        triggerToast(
          updates.isFavorite ? `Favorited task "${updated.title}"` : `Removed favorite: "${updated.title}"`,
          'success'
        );
      }

      await loadWorkspaceData(true); // Sync silently
    } catch (err) {
      // Rollback on failure
      setTasks(originalTasks);
      triggerToast('Failed to synchronize task updates', 'error');
    }
  };

  // Delete Action
  const handleDeleteTask = async (id: string) => {
    const taskToDelete = tasks.find((t) => t._id === id);
    if (!taskToDelete) return;

    if (!confirm(`Are you sure you want to delete "${taskToDelete.title}"?`)) return;

    try {
      await deleteTaskApi(id);
      triggerToast('Task deleted successfully', 'success');
      await loadWorkspaceData(true);
    } catch (err) {
      triggerToast('Failed to delete task', 'error');
    }
  };

  // Duplicate Action
  const handleDuplicateTask = async (task: Task) => {
    try {
      const { _id, createdAt, updatedAt, ...cleanTask } = task;
      const duplicated = await createTaskApi({
        ...cleanTask,
        title: `${cleanTask.title} (Duplicate)`,
        createdAt: new Date().toISOString() as any,
      });
      triggerToast(`Duplicated task to "${duplicated.title}"`, 'success');
      await loadWorkspaceData(true);
    } catch (err) {
      triggerToast('Failed to duplicate task', 'error');
    }
  };

  // Import CSV Action
  const handleImportTasksFromCsv = async (importedTasks: any[]) => {
    try {
      const result = await importTasksApi(importedTasks);
      triggerToast(`Imported ${result.count} tasks successfully!`, 'success');
      await loadWorkspaceData(true);
    } catch (err) {
      triggerToast('Error importing tasks spreadsheet', 'error');
    }
  };

  // Quick Action triggers from Dashboard
  const handleDashboardQuickAction = (action: string) => {
    if (action === 'new') {
      setEditingTask(null);
      setIsCreateOpen(true);
    } else if (action === 'view-tasks') {
      setTab('tasks');
    }
  };

  // Confetti particles wave
  const triggerConfettiBurst = () => {
    const id = Date.now();
    const burstCount = 15;
    const particles = Array.from({ length: burstCount }).map((_, idx) => ({
      id: id + idx,
      x: Math.random() * window.innerWidth,
      y: window.innerHeight,
    }));
    setConfettiWave((prev) => [...prev, ...particles]);
    setTimeout(() => {
      setConfettiWave((prev) => prev.filter((p) => p.id < id || p.id >= id + burstCount));
    }, 2000);
  };

  // --- 5. SEARCH & FILTER CALCULATION ---
  const getFilteredTasks = () => {
    return tasks
      .filter((task) => {
        // Search Filter
        if (filters.search) {
          const s = filters.search.toLowerCase();
          const matchTitle = task.title.toLowerCase().includes(s);
          const matchDesc = (task.description || '').toLowerCase().includes(s);
          const matchTags = (task.tags || []).some((t) => t.toLowerCase().includes(s));
          if (!matchTitle && !matchDesc && !matchTags) return false;
        }

        // Category Filter
        if (filters.category !== 'All') {
          if (task.category !== filters.category) return false;
        }

        // Status Filter
        if (filters.status !== 'all') {
          if (task.status !== filters.status) return false;
        }

        // Priority Filter
        if (filters.priority !== 'all') {
          if (task.priority !== filters.priority) return false;
        }

        return true;
      })
      .sort((a, b) => {
        // Sort Calculations
        switch (filters.sortBy) {
          case 'oldest':
            return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          case 'alphabetical':
            return a.title.localeCompare(b.title);
          case 'deadline':
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
          case 'priority':
            const priorityWeight: Record<string, number> = { urgent: 4, high: 3, medium: 2, low: 1 };
            return (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0);
          case 'newest':
          default:
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
      });
  };

  const filteredTasks = getFilteredTasks();

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-[#0B0F19] transition-colors duration-300">
      {/* Confetti Wave Celebrations */}
      <AnimatePresence>
        {confettiWave.map((p) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 1, x: p.x, y: p.y - 50, scale: Math.random() * 0.4 + 0.6 }}
            animate={{
              opacity: 0,
              y: p.y - window.innerHeight * 0.8,
              x: p.x + (Math.random() - 0.5) * 400,
              rotate: Math.random() * 720,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.8, ease: 'easeOut' }}
            className="fixed w-3.5 h-3.5 rounded-sm z-50 pointer-events-none"
            style={{
              backgroundColor: ['#6366F1', '#8B5CF6', '#06B6D4', '#22C55E', '#F59E0B', '#EF4444'][Math.floor(Math.random() * 6)],
            }}
          />
        ))}
      </AnimatePresence>

      {/* Navigation Sidebar */}
      <Sidebar
        currentTab={currentTab}
        setTab={setTab}
        isDark={isDark}
        toggleTheme={() => setIsDark(!isDark)}
        isCollapsed={isCollapsed}
        setCollapsed={setCollapsed}
        isMongo={isMongo}
        onShowShortcuts={() => setIsShortcutsOpen(true)}
      />

      {/* Master Content Container */}
      <main
        className={`flex-1 min-h-screen pb-24 md:pb-8 transition-all duration-300 ${
          isCollapsed ? 'md:pl-20' : 'md:pl-64'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 space-y-6">
          {/* Header Action Bar */}
          <header className="flex items-center justify-between pb-4 border-b border-slate-200/40 dark:border-slate-800/40">
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold tracking-wider text-indigo-500 uppercase">
                {currentTab} view
              </span>
              <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white capitalize tracking-tight flex items-center gap-2">
                {currentTab === 'dashboard' && 'Workspace Center'}
                {currentTab === 'tasks' && 'Task Backlog Board'}
                {currentTab === 'analytics' && 'Workspace Metrics'}
                {currentTab === 'settings' && 'App Preferences'}
              </h2>
            </div>

            {/* Quick Actions Header */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsShortcutsOpen(true)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200/50 dark:border-slate-800/50 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/40 text-xs font-semibold cursor-pointer"
                title="Keyboard shortcuts guide"
              >
                <HelpCircle className="w-4 h-4" /> Help
              </button>
              <button
                onClick={() => {
                  setEditingTask(null);
                  setIsCreateOpen(true);
                }}
                className="px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-500/20 transition-all hover:scale-105 active:scale-95 flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> New Task
              </button>
            </div>
          </header>

          {/* SKELETON LOADER STATE */}
          {isLoading ? (
            <div className="space-y-6">
              {/* Hero Banner skeleton */}
              <div className="h-44 w-full bg-slate-200/60 dark:bg-slate-800/40 rounded-3xl animate-pulse" />
              {/* Stat grid skeletons */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="h-28 bg-slate-200/60 dark:bg-slate-800/40 rounded-2xl animate-pulse" />
                ))}
              </div>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {/* VIEW 1: DASHBOARD */}
              {currentTab === 'dashboard' && (
                <motion.div
                  key="dashboard-view"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-6"
                >
                  <DashboardStatsPanel
                    stats={stats}
                    userName={userName}
                    onQuickAction={handleDashboardQuickAction}
                  />

                  {/* Dashboard lower split panels */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Tasks card highlight */}
                    <div className="lg:col-span-2 space-y-4">
                      <div className="flex items-center justify-between pb-1">
                        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                          <CheckSquare className="w-4 h-4 text-indigo-500" />
                          Favorite & Urgent Backlogs
                        </h3>
                        <button
                          onClick={() => setTab('tasks')}
                          className="text-xs text-indigo-500 hover:text-indigo-600 font-bold flex items-center gap-0.5 cursor-pointer"
                        >
                          All tasks <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {tasks.filter((t) => t.isFavorite || t.priority === 'urgent').length === 0 ? (
                        <div className="glass-panel p-8 rounded-2xl text-center space-y-2 text-slate-400">
                          <p className="text-xs font-semibold">No high priority or favorited tasks active.</p>
                          <p className="text-[11px]">Click the star on any task card to pin it here.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {tasks
                            .filter((t) => !t.completed && (t.isFavorite || t.priority === 'urgent'))
                            .slice(0, 4)
                            .map((task) => (
                              <TaskCard
                                key={task._id}
                                task={task}
                                onUpdate={handleUpdateTaskFields}
                                onDelete={handleDeleteTask}
                                onEdit={(t) => {
                                  setEditingTask(t);
                                  setIsCreateOpen(true);
                                }}
                                onDuplicate={handleDuplicateTask}
                                viewMode="grid"
                              />
                            ))}
                        </div>
                      )}
                    </div>

                    {/* Timeline logs block */}
                    <div className="lg:col-span-1">
                      <ActivityFeed logs={logs} />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* VIEW 2: TASKS BACKLOG */}
              {currentTab === 'tasks' && (
                <motion.div
                  key="tasks-view"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-6"
                >
                  <TaskFilters
                    filters={filters}
                    onChangeFilters={setFilters}
                    viewMode={viewMode}
                    onChangeViewMode={setViewMode}
                  />

                  {/* Tasks Container */}
                  {filteredTasks.length === 0 ? (
                    /* Empty States block */
                    <motion.div
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="glass-panel p-12 rounded-3xl text-center max-w-xl mx-auto space-y-4"
                    >
                      <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-primary dark:text-indigo-400 mx-auto shadow-inner">
                        <CheckSquare className="w-8 h-8" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">No active tasks found</h3>
                        <p className="text-xs text-slate-400 dark:text-slate-400 leading-relaxed max-w-sm mx-auto">
                          We couldn't find any tasks matching your filters. Clear queries or add a new goal card to kick off operations!
                        </p>
                      </div>
                      <div className="flex justify-center gap-3">
                        {filters.search || filters.category !== 'All' ? (
                          <button
                            onClick={() =>
                              setFilters({
                                search: '',
                                category: 'All',
                                status: 'all',
                                priority: 'all',
                                sortBy: 'newest',
                              })
                            }
                            className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            Reset filters
                          </button>
                        ) : null}
                        <button
                          onClick={() => {
                            setEditingTask(null);
                            setIsCreateOpen(true);
                          }}
                          className="px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shadow-md"
                        >
                          <Plus className="w-4 h-4" /> Create first task
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    /* Render Cards/Lists */
                    <div
                      className={
                        viewMode === 'grid'
                          ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
                          : 'flex flex-col gap-3'
                      }
                    >
                      {filteredTasks.map((task) => (
                        <TaskCard
                          key={task._id}
                          task={task}
                          onUpdate={handleUpdateTaskFields}
                          onDelete={handleDeleteTask}
                          onEdit={(t) => {
                            setEditingTask(t);
                            setIsCreateOpen(true);
                          }}
                          onDuplicate={handleDuplicateTask}
                          searchQuery={filters.search}
                          viewMode={viewMode}
                        />
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* VIEW 3: ANALYTICS METRICS */}
              {currentTab === 'analytics' && (
                <motion.div
                  key="analytics-view"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                >
                  <AnalyticsCharts stats={stats} />
                </motion.div>
              )}

              {/* VIEW 4: APP SETTINGS & UTILITIES */}
              {currentTab === 'settings' && (
                <motion.div
                  key="settings-view"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                >
                  <SettingsPanel
                    userName={userName}
                    setUserName={setUserName}
                    userEmail={userEmail}
                    setUserEmail={setUserEmail}
                    isDark={isDark}
                    toggleTheme={() => setIsDark(!isDark)}
                    isMongo={isMongo}
                    tasks={tasks}
                    onImportTasks={handleImportTasksFromCsv}
                    onTriggerToast={triggerToast}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </main>

      {/* Keyboard Shortcuts Dialog Help overlay */}
      <KeyboardShortcutsHelp isOpen={isShortcutsOpen} onClose={() => setIsShortcutsOpen(false)} />

      {/* Task Creation Form Side Drawer Modal */}
      <TaskModal
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleCreateOrUpdateTask}
        editingTask={editingTask}
      />

      {/* Full custom responsive toast triggers */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
}
