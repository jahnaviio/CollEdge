/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import { BarChart3, PieChart as PieIcon, Activity, TrendingUp } from 'lucide-react';
import { DashboardStats } from '../types.ts';

interface AnalyticsChartsProps {
  stats: DashboardStats;
}

export default function AnalyticsCharts({ stats }: AnalyticsChartsProps) {
  // Brand color variables
  const COLORS = {
    primary: '#6366F1',
    secondary: '#8B5CF6',
    accent: '#06B6D4',
    success: '#22C55E',
    warning: '#F59E0B',
    danger: '#EF4444',
    slate: '#64748B',
  };

  // Map category cell colors
  const categoryColors = [
    COLORS.primary,
    COLORS.secondary,
    COLORS.accent,
    COLORS.success,
    COLORS.warning,
    COLORS.danger,
    COLORS.slate,
    '#EC4899', // Pink
  ];

  // Map priority cell colors
  const priorityColors: Record<string, string> = {
    Low: COLORS.slate,
    Medium: COLORS.primary,
    High: COLORS.warning,
    Urgent: COLORS.danger,
  };

  // Custom tooltips to match modern SaaS aesthetics
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/95 dark:bg-[#12192C]/95 border border-slate-200/50 dark:border-slate-800/50 p-3 rounded-xl shadow-xl text-xs backdrop-blur-md">
          <p className="font-bold text-slate-800 dark:text-slate-100 mb-1">{label}</p>
          {payload.map((pld: any, index: number) => (
            <div key={index} className="flex items-center gap-2 mt-1">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: pld.color || pld.fill }} />
              <span className="text-slate-500 dark:text-slate-400 font-medium capitalize">{pld.name}:</span>
              <span className="font-extrabold text-slate-900 dark:text-white font-mono">{pld.value}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Analytics overview */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4"
      >
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <BarChart3 className="w-5 h-5 text-indigo-500" />
            Workspace Productivity Intelligence
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-400 leading-normal">
            Real-time charts illustrating completions, category spreads, and velocity.
          </p>
        </div>
        <div className="flex gap-4">
          <div className="text-center bg-slate-50 dark:bg-slate-900/40 px-4 py-2.5 border border-slate-100 dark:border-slate-800/30 rounded-xl">
            <span className="block text-[10px] font-bold text-slate-400 uppercase">Velocity Rate</span>
            <span className="text-lg font-extrabold text-indigo-500 font-mono flex items-center gap-1 justify-center mt-0.5">
              <TrendingUp className="w-4 h-4" />
              {stats.completionPercentage}%
            </span>
          </div>
          <div className="text-center bg-slate-50 dark:bg-slate-900/40 px-4 py-2.5 border border-slate-100 dark:border-slate-800/30 rounded-xl">
            <span className="block text-[10px] font-bold text-slate-400 uppercase">Total Completed</span>
            <span className="text-lg font-extrabold text-emerald-500 font-mono mt-0.5 block">
              {stats.completed}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Grid: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Weekly productivity trend (Area chart) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.05 }}
          className="glass-panel p-5 rounded-2xl"
        >
          <div className="flex items-center gap-2.5 mb-5">
            <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 dark:text-indigo-400">
              <Activity className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Weekly Task Velocity</h3>
          </div>
          <div className="h-72 w-full text-xs">
            {stats.weeklyActivity && stats.weeklyActivity.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.weeklyActivity} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.success} stopOpacity={0.2} />
                      <stop offset="95%" stopColor={COLORS.success} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorCreated" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.15} />
                      <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.08)" />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: '#94a3b8' }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: '#94a3b8' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="top" height={36} iconType="circle" iconSize={6} />
                  <Area
                    name="Completed"
                    type="monotone"
                    dataKey="completed"
                    stroke={COLORS.success}
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorCompleted)"
                  />
                  <Area
                    name="Created"
                    type="monotone"
                    dataKey="created"
                    stroke={COLORS.primary}
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorCreated)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <span>Gathering performance trends...</span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Chart 2: Category distribution (Pie chart) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="glass-panel p-5 rounded-2xl"
        >
          <div className="flex items-center gap-2.5 mb-5">
            <div className="p-1.5 rounded-lg bg-pink-50 dark:bg-pink-950/40 text-pink-500 dark:text-pink-400">
              <PieIcon className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Task Spread by Category</h3>
          </div>
          <div className="h-72 w-full text-xs flex items-center justify-center">
            {stats.byCategory && stats.byCategory.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.byCategory}
                    cx="50%"
                    cy="45%"
                    innerRadius={65}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {stats.byCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={categoryColors[index % categoryColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    verticalAlign="bottom"
                    height={40}
                    iconType="circle"
                    iconSize={6}
                    wrapperStyle={{ fontSize: '11px', fontWeight: 500 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <span>Seed categories to reveal chart spreads.</span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Chart 3: Priorities spread (Rounded Bar Chart) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 }}
          className="glass-panel p-5 rounded-2xl lg:col-span-2"
        >
          <div className="flex items-center gap-2.5 mb-5">
            <div className="p-1.5 rounded-lg bg-cyan-50 dark:bg-cyan-950/40 text-cyan-500 dark:text-cyan-400">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Priority Level Volume</h3>
          </div>
          <div className="h-72 w-full text-xs">
            {stats.byPriority && stats.byPriority.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.byPriority} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.08)" />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: '#94a3b8' }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: '#94a3b8' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" name="Tasks" radius={[6, 6, 0, 0]}>
                    {stats.byPriority.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={priorityColors[entry.name] || COLORS.primary} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <span>Priority volume will accumulate as you configure tasks.</span>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
