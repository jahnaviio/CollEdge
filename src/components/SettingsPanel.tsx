/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import {
  User,
  Settings,
  Download,
  Upload,
  CloudLightning,
  Bell,
  Sun,
  Moon,
  CheckCircle,
  FileSpreadsheet,
} from 'lucide-react';
import { Task } from '../types.ts';

interface SettingsPanelProps {
  userName: string;
  setUserName: (name: string) => void;
  userEmail: string;
  setUserEmail: (email: string) => void;
  isDark: boolean;
  toggleTheme: () => void;
  isMongo: boolean;
  tasks: Task[];
  onImportTasks: (tasks: any[]) => Promise<void>;
  onTriggerToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export default function SettingsPanel({
  userName,
  setUserName,
  userEmail,
  setUserEmail,
  isDark,
  toggleTheme,
  isMongo,
  tasks,
  onImportTasks,
  onTriggerToast,
}: SettingsPanelProps) {
  const [profileName, setProfileName] = useState(userName);
  const [profileEmail, setProfileEmail] = useState(userEmail);
  const [notificationToggle, setNotificationToggle] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Save profile updates
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) {
      onTriggerToast('Name cannot be empty', 'error');
      return;
    }
    setUserName(profileName.trim());
    setUserEmail(profileEmail.trim());
    onTriggerToast('Profile settings saved successfully', 'success');
  };

  // CSV Exporter
  const handleExportCsv = () => {
    if (tasks.length === 0) {
      onTriggerToast('No tasks found to export', 'error');
      return;
    }

    try {
      const headers = ['Title', 'Description', 'Status', 'Priority', 'Category', 'DueDate', 'Tags', 'Completed', 'Favorite'];
      const rows = tasks.map((t) => [
        `"${t.title.replace(/"/g, '""')}"`,
        `"${(t.description || '').replace(/"/g, '""')}"`,
        t.status,
        t.priority,
        t.category,
        t.dueDate,
        `"${(t.tags || []).join(',')}"`,
        t.completed ? 'true' : 'false',
        t.isFavorite ? 'true' : 'false',
      ]);

      const csvContent =
        'data:text/csv;charset=utf-8,' +
        [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `task_tracker_export_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      onTriggerToast('CSV Exported successfully!', 'success');
    } catch (err) {
      console.error(err);
      onTriggerToast('Failed to export CSV', 'error');
    }
  };

  // CSV Parser & Importer
  const parseCsvAndImport = (csvText: string) => {
    try {
      const lines = csvText.split('\n');
      if (lines.length < 2) {
        onTriggerToast('Invalid CSV format. Header row required.', 'error');
        return;
      }

      const headers = lines[0].split(',').map((h) => h.trim().replace(/"/g, ''));
      const importedTasks: any[] = [];

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        // Custom split to ignore commas inside quotes
        const matches = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
        const row = matches ? matches.map((val) => val.replace(/^"|"$/g, '').trim()) : line.split(',');

        if (row.length < 2) continue;

        const taskObj: any = {
          title: row[0] || 'Untitled Imported Task',
          description: row[1] || '',
          status: (row[2] || 'todo').toLowerCase(),
          priority: (row[3] || 'medium').toLowerCase(),
          category: row[4] || 'Work',
          dueDate: row[5] || new Date().toISOString().split('T')[0],
          tags: row[6] ? row[6].split(',') : [],
          completed: row[7] === 'true',
          isFavorite: row[8] === 'true',
        };

        importedTasks.push(taskObj);
      }

      if (importedTasks.length === 0) {
        onTriggerToast('No valid tasks parsed from CSV', 'error');
        return;
      }

      onImportTasks(importedTasks);
    } catch (err) {
      console.error(err);
      onTriggerToast('Error parsing CSV file', 'error');
    }
  };

  // Upload actions
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          parseCsvAndImport(evt.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.name.endsWith('.csv')) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          parseCsvAndImport(evt.target.result as string);
        }
      };
      reader.readAsText(file);
    } else {
      onTriggerToast('Please drop a valid .csv spreadsheet file', 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Col 1: Profile Customizer Settings */}
      <div className="lg:col-span-2 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-6 rounded-2xl space-y-5"
        >
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800/40">
            <User className="w-5 h-5 text-indigo-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Profile Workspace Settings</h3>
              <p className="text-[10px] text-slate-400">Edit your display avatar credentials.</p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 text-sm border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Email Address
                </label>
                <input
                  type="email"
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 text-sm border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-500/20 transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                Save Profile settings
              </button>
            </div>
          </form>
        </motion.div>

        {/* Col 1-b: CSV Data Center */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass-panel p-6 rounded-2xl space-y-5"
        >
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800/40">
            <FileSpreadsheet className="w-5 h-5 text-emerald-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">CSV Data Import & Export</h3>
              <p className="text-[10px] text-slate-400">Backup or seed task histories cleanly.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Export block */}
            <div className="space-y-3 bg-slate-50/50 dark:bg-slate-900/30 p-4 border border-slate-100 dark:border-slate-800/40 rounded-xl">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Export Spreadsheet</h4>
              <p className="text-[11px] text-slate-400 leading-normal">
                Download your entire list of tasks, statuses, priorities, category pills, and descriptions into a reusable CSV file.
              </p>
              <button
                onClick={handleExportCsv}
                className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-300 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 text-slate-400" />
                Export Tasks as CSV
              </button>
            </div>

            {/* Import block (with drag/drop) */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`space-y-3 p-4 border rounded-xl flex flex-col justify-between transition-all ${
                isDragging
                  ? 'border-indigo-500 bg-indigo-50/10 dark:bg-indigo-950/10'
                  : 'border-dashed border-slate-200 dark:border-slate-800 bg-transparent'
              }`}
            >
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Import Spreadsheet</h4>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Drop a `.csv` format task list or click upload. Required headers: `Title`, `DueDate`.
                </p>
              </div>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".csv"
                className="hidden"
              />

              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer border border-slate-200/50 dark:border-slate-800"
              >
                <Upload className="w-4 h-4 text-slate-400" />
                Upload CSV File
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Col 2: Preferences / System status sidebar */}
      <div className="space-y-6">
        {/* Toggle list */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel p-6 rounded-2xl space-y-5"
        >
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800/40">
            <Settings className="w-5 h-5 text-indigo-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Workspace Settings</h3>
              <p className="text-[10px] text-slate-400">Configure client behavior options.</p>
            </div>
          </div>

          <div className="space-y-4 text-xs font-medium text-slate-600 dark:text-slate-300">
            {/* Dark mode manual toggle */}
            <div className="flex items-center justify-between py-1 border-b border-slate-50 dark:border-slate-900">
              <span className="flex items-center gap-2">
                {isDark ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                Theme Theme State
              </span>
              <button
                onClick={toggleTheme}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-[11px] font-bold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer text-slate-700 dark:text-slate-300"
              >
                {isDark ? 'Set Light Mode' : 'Set Dark Mode'}
              </button>
            </div>

            {/* Notification mock toggle */}
            <div className="flex items-center justify-between py-1 border-b border-slate-50 dark:border-slate-900">
              <span className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-slate-400" />
                Toast Alerts Enabled
              </span>
              <button
                onClick={() => {
                  setNotificationToggle(!notificationToggle);
                  onTriggerToast(
                    `Notifications turned ${!notificationToggle ? 'ON' : 'OFF'}`,
                    'info'
                  );
                }}
                className={`w-10 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                  notificationToggle ? 'bg-indigo-500' : 'bg-slate-200 dark:bg-slate-800'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    notificationToggle ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </motion.div>

        {/* DB Connection stats */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-panel p-6 rounded-2xl bg-indigo-50/10 dark:bg-indigo-950/10 border border-indigo-500/10 dark:border-indigo-500/5 space-y-4"
        >
          <div className="flex items-center gap-2">
            <CloudLightning className={`w-5 h-5 ${isMongo ? 'text-emerald-500' : 'text-amber-500'}`} />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Sync Architecture</h3>
          </div>

          <div className="space-y-3.5 text-xs text-slate-500">
            <p className="leading-relaxed">
              Your server database is currently running under{' '}
              <strong className="text-indigo-600 dark:text-indigo-400">
                {isMongo ? 'MongoDB Atlas Mode' : 'Local File Sandbox Mode'}
              </strong>
              .
            </p>
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800/40 text-[11px] leading-relaxed">
              {isMongo ? (
                <span>
                  🚀 Connected to live database cluster. Tasks are written to collections instantly, allowing real cloud persistence.
                </span>
              ) : (
                <span>
                  💡 Running with auto-fallback local file storage (`data_db.json`). Changes are kept stable in container volume storage. Configure `MONGODB_URI` environment variable to connect to MongoDB Atlas.
                </span>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
