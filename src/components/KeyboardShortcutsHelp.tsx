/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Keyboard, X } from 'lucide-react';

interface KeyboardShortcutsHelpProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function KeyboardShortcutsHelp({ isOpen, onClose }: KeyboardShortcutsHelpProps) {
  const shortcuts = [
    { key: 'N', desc: 'Create a new task' },
    { key: 'F', desc: 'Focus workspace search bar' },
    { key: 'D', desc: 'Navigate to Dashboard' },
    { key: 'T', desc: 'Navigate to Tasks Board' },
    { key: 'A', desc: 'Navigate to Analytics' },
    { key: 'S', desc: 'Navigate to Settings' },
    { key: '⌘ + B', desc: 'Toggle navigation sidebar' },
    { key: 'ESC', desc: 'Close open dialogs or clear focus' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/30 dark:bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', duration: 0.35 }}
            className="relative bg-white dark:bg-[#0E1322] border border-slate-200/80 dark:border-slate-800/80 w-full max-w-sm rounded-2xl shadow-2xl p-5 overflow-hidden z-10"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800/40">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Keyboard className="w-4 h-4 text-indigo-500" />
                Keyboard Shortcuts Guide
              </h3>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* List */}
            <div className="mt-4 space-y-2.5">
              {shortcuts.map((shortcut) => (
                <div key={shortcut.key} className="flex items-center justify-between text-xs py-1">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    {shortcut.desc}
                  </span>
                  <kbd className="px-2 py-1 rounded-lg font-mono font-bold bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-indigo-400 border border-slate-200/50 dark:border-slate-800 shadow-sm uppercase tracking-wide">
                    {shortcut.key}
                  </kbd>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="mt-5 text-center text-[10px] text-slate-400 dark:text-slate-500 font-medium">
              Designed for power users. Press any key to navigate instantly.
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
