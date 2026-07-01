/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import {
  PlusCircle,
  CheckCircle,
  RotateCcw,
  Star,
  Trash,
  Copy,
  History,
  FolderOpen,
} from 'lucide-react';
import { ActivityLog } from '../types.ts';

interface ActivityFeedProps {
  logs: ActivityLog[];
}

export default function ActivityFeed({ logs }: ActivityFeedProps) {
  // Map operation types to responsive color dots and icons
  const getActionStyles = (action: string) => {
    switch (action) {
      case 'create':
        return {
          icon: PlusCircle,
          colorClass: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-100 dark:border-indigo-900/30',
        };
      case 'complete':
        return {
          icon: CheckCircle,
          colorClass: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-100 dark:border-emerald-900/30',
        };
      case 'uncomplete':
        return {
          icon: RotateCcw,
          colorClass: 'text-amber-500 bg-amber-50 dark:bg-amber-950/40 border-amber-100 dark:border-amber-900/30',
        };
      case 'favorite':
      case 'unfavorite':
        return {
          icon: Star,
          colorClass: 'text-amber-500 bg-amber-50 dark:bg-amber-950/40 border-amber-100 dark:border-amber-900/30',
        };
      case 'delete':
        return {
          icon: Trash,
          colorClass: 'text-rose-500 bg-rose-50 dark:bg-rose-950/40 border-rose-100 dark:border-rose-900/30',
        };
      case 'duplicate':
        return {
          icon: Copy,
          colorClass: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-100 dark:border-indigo-900/30',
        };
      case 'import':
        return {
          icon: FolderOpen,
          colorClass: 'text-cyan-500 bg-cyan-50 dark:bg-cyan-950/40 border-cyan-100 dark:border-cyan-900/30',
        };
      default:
        return {
          icon: History,
          colorClass: 'text-slate-500 bg-slate-50 dark:bg-slate-800 border-slate-200/30',
        };
    }
  };

  // Format date string to relative text (e.g. "Just now", "2 minutes ago", "Today at 5:00 PM")
  const formatTimeAgo = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffSecs = Math.floor(diffMs / 1000);
      const diffMins = Math.floor(diffSecs / 60);
      const diffHrs = Math.floor(diffMins / 60);

      if (diffSecs < 15) return 'Just now';
      if (diffSecs < 60) return `${diffSecs}s ago`;
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHrs < 24) return `${diffHrs}h ago`;

      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="glass-panel p-5 rounded-2xl">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <History className="w-4 h-4 text-slate-400" />
          Workspace Activity Stream
        </h3>
        <span className="text-[10px] bg-slate-50 dark:bg-slate-900 text-slate-400 px-2 py-0.5 rounded-lg border border-slate-200/10 dark:border-slate-800/30 uppercase font-semibold">
          Live feed
        </span>
      </div>

      {logs.length === 0 ? (
        <div className="text-center py-8 text-slate-400 text-xs space-y-1">
          <p>No activity logged yet.</p>
          <p className="text-[11px] text-slate-400">Operations will log dynamically here.</p>
        </div>
      ) : (
        <div className="relative border-l border-slate-100 dark:border-slate-800/60 ml-3 space-y-5 py-2">
          {logs.slice(0, 8).map((log, index) => {
            const styles = getActionStyles(log.action);
            const Icon = styles.icon;

            return (
              <motion.div
                key={log._id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: index * 0.03 }}
                className="relative pl-7 flex items-start gap-3"
              >
                {/* Timeline Icon */}
                <div
                  className={`absolute left-0 top-0.5 -translate-x-1/2 flex items-center justify-center w-6.5 h-6.5 rounded-full border shadow-sm ${styles.colorClass}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>

                {/* Details Content */}
                <div className="flex-1 min-w-0 space-y-0.5 text-xs">
                  <p className="text-slate-700 dark:text-slate-300 font-medium leading-normal">
                    {log.details}
                  </p>
                  <span className="block text-[10px] text-slate-400 font-medium font-mono">
                    {formatTimeAgo(log.timestamp)}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
