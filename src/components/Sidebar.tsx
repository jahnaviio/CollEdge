/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import {
  LayoutDashboard,
  CheckSquare,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  CloudLightning,
  Keyboard,
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setTab: (tab: string) => void;
  isDark: boolean;
  toggleTheme: () => void;
  isCollapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  isMongo: boolean;
  onShowShortcuts: () => void;
}

export default function Sidebar({
  currentTab,
  setTab,
  isDark,
  toggleTheme,
  isCollapsed,
  setCollapsed,
  isMongo,
  onShowShortcuts,
}: SidebarProps) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, shortcut: 'D' },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare, shortcut: 'T' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, shortcut: 'A' },
    { id: 'settings', label: 'Settings', icon: Settings, shortcut: 'S' },
  ];

  return (
    <>
      {/* 1. Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col h-screen fixed left-0 top-0 z-30 bg-white dark:bg-[#0E1322] border-r border-slate-200/60 dark:border-slate-800/60 transition-all duration-300 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Header Logo */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200/60 dark:border-slate-800/60">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-secondary text-white shadow-md shadow-indigo-500/25 shrink-0">
              <CheckSquare className="w-5 h-5" />
            </div>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-lg font-bold bg-gradient-to-r from-slate-900 to-indigo-950 dark:from-white dark:to-slate-200 bg-clip-text text-transparent tracking-tight whitespace-nowrap"
              >
                Task Tracker
              </motion.span>
            )}
          </div>

          <button
            onClick={() => setCollapsed(!isCollapsed)}
            className="p-1.5 rounded-lg border border-slate-200/50 dark:border-slate-800/50 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Database Status Indicator */}
        {!isCollapsed && (
          <div className="px-5 py-3 mx-4 my-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800/40 flex items-center gap-3 text-xs">
            <CloudLightning className={`w-4 h-4 ${isMongo ? 'text-emerald-500' : 'text-amber-500'}`} />
            <div className="overflow-hidden">
              <p className="font-semibold text-slate-700 dark:text-slate-300">
                {isMongo ? 'MongoDB Connected' : 'Local Sandbox mode'}
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                {isMongo ? 'Atlas persistence' : 'Auto file persistence'}
              </p>
            </div>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const isActive = currentTab === item.id;
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center justify-between p-3 rounded-xl text-sm font-medium transition-all group cursor-pointer ${
                  isActive
                    ? 'bg-indigo-50 dark:bg-indigo-950/30 text-primary dark:text-indigo-400 shadow-sm border border-indigo-100/50 dark:border-indigo-900/30'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 transition-transform group-hover:scale-105 ${isActive ? 'text-primary dark:text-indigo-400' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200'}`} />
                  {!isCollapsed && <span>{item.label}</span>}
                </div>
                {!isCollapsed && (
                  <span className="hidden group-hover:inline-block px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200/30 dark:border-slate-700/30 uppercase">
                    {item.shortcut}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-slate-200/60 dark:border-slate-800/60 space-y-2">
          {/* Keyboard Shortcuts Trigger */}
          <button
            onClick={onShowShortcuts}
            className="w-full flex items-center gap-3 p-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/30 cursor-pointer"
          >
            <Keyboard className="w-4 h-4 shrink-0" />
            {!isCollapsed && <span>Keyboard Shortcuts</span>}
          </button>

          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-between p-2 rounded-xl border border-slate-200/50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              {isDark ? (
                <Moon className="w-5 h-5 text-indigo-400" />
              ) : (
                <Sun className="w-5 h-5 text-amber-500" />
              )}
              {!isCollapsed && (
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {isDark ? 'Dark Theme' : 'Light Theme'}
                </span>
              )}
            </div>
            {!isCollapsed && (
              <span className="text-[10px] text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-lg border border-slate-200/40 dark:border-slate-700/40">
                ⌘B
              </span>
            )}
          </button>
        </div>
      </aside>

      {/* 2. Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0E1322]/95 border-t border-slate-200/80 dark:border-slate-800/80 backdrop-blur-md px-3 py-1 flex items-center justify-around shadow-lg shadow-black/10">
        {navItems.map((item) => {
          const isActive = currentTab === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all cursor-pointer ${
                isActive
                  ? 'text-primary dark:text-indigo-400 font-medium'
                  : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] tracking-tight">{item.label}</span>
            </button>
          );
        })}
        {/* Mobile Sun/Moon trigger */}
        <button
          onClick={toggleTheme}
          className="flex flex-col items-center gap-1 py-1 px-3 text-slate-400 dark:text-slate-500 cursor-pointer"
          aria-label="Toggle theme"
        >
          {isDark ? <Moon className="w-5 h-5 text-indigo-400" /> : <Sun className="w-5 h-5 text-amber-500" />}
          <span className="text-[10px]">Theme</span>
        </button>
      </nav>
    </>
  );
}
