/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Layers,
  Sparkles,
  ArrowRightLeft,
  CalendarDays,
} from 'lucide-react';
import { DashboardStats } from '../types.ts';

interface DashboardStatsProps {
  stats: DashboardStats;
  userName: string;
  onQuickAction: (action: string) => void;
}

export default function DashboardStatsPanel({ stats, userName, onQuickAction }: DashboardStatsProps) {
  // Stagger parameters for layout container
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } },
  };

  // Dynamic feedback comments based on productivity
  const getMotivationalMessage = () => {
    const pct = stats.completionPercentage;
    if (pct === 100 && stats.total > 0) return { title: 'Elite Productivity!', desc: "All tasks completed! You've reached inbox zero. Enjoy the peace!" };
    if (pct >= 75) return { title: 'Crushing It!', desc: "You're deep in the zone. Just a few more items to finish up." };
    if (pct >= 40) return { title: 'Great Momentum!', desc: 'Keep going, you are making steady progress today.' };
    if (stats.total === 0) return { title: 'Fresh Canvas!', desc: 'No tasks on your plate. Click \"New Task\" below to seed your goals.' };
    return { title: 'One step at a time', desc: 'Focus on your highest priority task and build up momentum.' };
  };

  const motivation = getMotivationalMessage();

  return (
    <div className="space-y-6">
      {/* 1. Hero Welcome & Circular Completion Panel */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-secondary p-6 md:p-8 text-white shadow-xl shadow-indigo-500/20"
      >
        {/* Subtle decorative background circles */}
        <div className="absolute right-[-10%] top-[-20%] w-80 h-80 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute left-[30%] bottom-[-40%] w-60 h-60 rounded-full bg-indigo-400/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              <span>SaaS Task Workspace</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Welcome back, {userName || 'Productivity Champ'}!
            </h1>
            <p className="text-indigo-100 font-medium text-sm md:text-base leading-relaxed">
              {motivation.title} — {motivation.desc}
            </p>

            {/* Quick Actions Rail */}
            <div className="flex flex-wrap gap-2 pt-2">
              <button
                onClick={() => onQuickAction('new')}
                className="px-4 py-2 rounded-xl bg-white text-indigo-600 hover:bg-indigo-50 text-xs font-semibold shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                + Create Task
              </button>
              <button
                onClick={() => onQuickAction('view-tasks')}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-white text-xs font-semibold transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                View Task Board
              </button>
            </div>
          </div>

          {/* Premium Radial Completion Gauge */}
          <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md border border-white/10 p-4 rounded-2xl md:self-center shrink-0">
            <div className="relative w-20 h-20 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                {/* Background Ring */}
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  stroke="rgba(255,255,255,0.15)"
                  strokeWidth="6"
                  fill="transparent"
                />
                {/* Progress Ring with animation */}
                <motion.circle
                  cx="40"
                  cy="40"
                  r="34"
                  stroke="#ffffff"
                  strokeWidth="6"
                  fill="transparent"
                  strokeDasharray={2 * Math.PI * 34}
                  initial={{ strokeDashoffset: 2 * Math.PI * 34 }}
                  animate={{ strokeDashoffset: 2 * Math.PI * 34 * (1 - stats.completionPercentage / 100) }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-lg font-bold tracking-tight">{stats.completionPercentage}%</span>
                <span className="block text-[8px] text-indigo-200 font-bold uppercase tracking-wider">Done</span>
              </div>
            </div>
            <div>
              <p className="text-sm font-bold leading-tight">Workspace</p>
              <p className="text-xs text-indigo-200">
                {stats.completed} of {stats.total} completed
              </p>
              <div className="w-24 h-1.5 bg-white/15 rounded-full mt-2 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${stats.completionPercentage}%` }}
                  transition={{ duration: 1 }}
                  className="h-full bg-white rounded-full"
                />
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 2. Grid Statistics Cards */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {/* Total Tasks Card */}
        <motion.div
          variants={itemVariants}
          className="glass-panel p-5 rounded-2xl relative overflow-hidden transition-all hover:scale-[1.02] hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Total Tasks
            </span>
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 dark:text-indigo-400">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
              {stats.total}
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 flex items-center gap-1">
              Active backlog & pipeline
            </p>
          </div>
        </motion.div>

        {/* Completed Card */}
        <motion.div
          variants={itemVariants}
          className="glass-panel p-5 rounded-2xl relative overflow-hidden transition-all hover:scale-[1.02] hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Completed
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 dark:text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
              {stats.completed}
            </h3>
            <p className="text-xs text-emerald-500 dark:text-emerald-400 mt-1">
              Archived tasks resolved
            </p>
          </div>
        </motion.div>

        {/* Pending Card */}
        <motion.div
          variants={itemVariants}
          className="glass-panel p-5 rounded-2xl relative overflow-hidden transition-all hover:scale-[1.02] hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Pending
            </span>
            <div className="p-2 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-sky-500 dark:text-sky-400">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
              {stats.pending}
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              Items currently active
            </p>
          </div>
        </motion.div>

        {/* Overdue Card */}
        <motion.div
          variants={itemVariants}
          className={`glass-panel p-5 rounded-2xl relative overflow-hidden transition-all hover:scale-[1.02] hover:shadow-md ${
            stats.overdue > 0 ? 'ring-1 ring-rose-500/20' : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Overdue
            </span>
            <div
              className={`p-2 rounded-xl ${
                stats.overdue > 0
                  ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-500'
                  : 'bg-slate-50 dark:bg-slate-950/40 text-slate-400'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3
              className={`text-2xl md:text-3xl font-extrabold font-mono ${
                stats.overdue > 0 ? 'text-rose-500' : 'text-slate-900 dark:text-white'
              }`}
            >
              {stats.overdue}
            </h3>
            <p
              className={`text-xs mt-1 ${
                stats.overdue > 0 ? 'text-rose-400 font-medium' : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              {stats.overdue > 0 ? 'Requires attention!' : 'Zero overdue tasks'}
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
