/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Calendar,
  MoreVertical,
  Star,
  Edit2,
  Trash2,
  Copy,
  CheckCircle,
  Tag,
  FolderOpen,
  CheckSquare,
} from 'lucide-react';
import { Task } from '../types.ts';

interface TaskCardProps {
  task: Task;
  onUpdate: (id: string, updates: Partial<Task>) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDuplicate: (task: Task) => void;
  searchQuery?: string;
  viewMode: 'grid' | 'list';
}

export default function TaskCard({
  task,
  onUpdate,
  onDelete,
  onEdit,
  onDuplicate,
  searchQuery = '',
  viewMode,
}: TaskCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  // Highlighting function for searched keywords
  const highlightText = (text: string, search: string) => {
    if (!search || !text) return text;
    const parts = text.split(new RegExp(`(${search.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')})`, 'gi'));
    return (
      <>
        {parts.map((part, index) =>
          part.toLowerCase() === search.toLowerCase() ? (
            <mark key={index} className="bg-yellow-200/90 dark:bg-yellow-500/40 text-slate-900 dark:text-white px-0.5 rounded">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </>
    );
  };

  // Color assignments for priority pills
  const getPriorityColors = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'text-rose-600 bg-rose-50 dark:text-rose-400 dark:bg-rose-950/40 border border-rose-200/40 dark:border-rose-900/40';
      case 'high':
        return 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/40 border border-amber-200/40 dark:border-amber-900/40';
      case 'medium':
        return 'text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-950/40 border border-indigo-200/40 dark:border-indigo-900/40';
      default:
        return 'text-slate-500 bg-slate-50 dark:text-slate-400 dark:bg-slate-800/60 border border-slate-200/30 dark:border-slate-700/30';
    }
  };

  // Status labels mapping
  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'backlog':
        return 'Backlog';
      case 'todo':
        return 'To Do';
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      default:
        return status;
    }
  };

  const getStatusDot = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-emerald-500 shadow-sm shadow-emerald-500/30';
      case 'in_progress':
        return 'bg-amber-500 shadow-sm shadow-amber-500/30';
      case 'todo':
        return 'bg-primary shadow-sm shadow-indigo-500/30';
      default:
        return 'bg-slate-400';
    }
  };

  // Format YYYY-MM-DD due date to friendly format
  const formatFriendlyDate = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  // Toggle favorite / complete handlers
  const handleToggleComplete = () => {
    onUpdate(task._id, { completed: !task.completed, status: !task.completed ? 'completed' : 'todo' });
  };

  const handleToggleFavorite = () => {
    onUpdate(task._id, { isFavorite: !task.isFavorite });
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.96 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.25 } },
  };

  // --- RENDERING 1: KANBAN GRID-CARD VIEW ---
  if (viewMode === 'grid') {
    return (
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        whileHover={{ y: -4, transition: { duration: 0.15 } }}
        className={`glass-panel p-5 rounded-2xl relative flex flex-col justify-between group transition-all duration-200 ${
          task.completed ? 'opacity-70 border-emerald-500/10 dark:border-emerald-500/5' : ''
        }`}
      >
        <div>
          {/* Row 1: Category & Actions */}
          <div className="flex items-center justify-between mb-3.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/30 dark:border-slate-700/30">
              <FolderOpen className="w-3.5 h-3.5 text-slate-400" />
              {task.category || 'Work'}
            </span>

            <div className="flex items-center gap-1 relative">
              {/* Favorite Star Button */}
              <button
                onClick={handleToggleFavorite}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-amber-500 transition-colors cursor-pointer"
                title={task.isFavorite ? 'Unfavorite' : 'Favorite'}
              >
                <Star className={`w-4 h-4 ${task.isFavorite ? 'text-amber-400 fill-amber-400' : ''}`} />
              </button>

              {/* Action Menu Trigger */}
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {/* Dropdown Menu */}
              {showMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                  <div className="absolute right-0 top-7 w-40 z-50 bg-white dark:bg-[#12192C] border border-slate-200/70 dark:border-slate-800/70 rounded-xl shadow-xl p-1 text-xs">
                    <button
                      onClick={() => {
                        onEdit(task);
                        setShowMenu(false);
                      }}
                      className="w-full text-left p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300 flex items-center gap-2 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" /> Edit Details
                    </button>
                    <button
                      onClick={() => {
                        onDuplicate(task);
                        setShowMenu(false);
                      }}
                      className="w-full text-left p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300 flex items-center gap-2 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" /> Duplicate
                    </button>
                    <button
                      onClick={() => {
                        onDelete(task._id);
                        setShowMenu(false);
                      }}
                      className="w-full text-left p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 flex items-center gap-2 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete Task
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Row 2: Title and Checkbox */}
          <div className="flex gap-3 items-start">
            <button
              onClick={handleToggleComplete}
              className={`mt-1 rounded-md cursor-pointer text-slate-300 hover:text-emerald-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors shrink-0`}
              title={task.completed ? 'Mark Active' : 'Mark Completed'}
            >
              <CheckSquare className={`w-5 h-5 ${task.completed ? 'text-emerald-500 fill-emerald-50 dark:fill-emerald-950/20' : 'text-slate-400'}`} />
            </button>

            <div className="space-y-1">
              <h4
                className={`font-semibold tracking-tight text-slate-900 dark:text-white leading-snug break-words ${
                  task.completed ? 'line-through text-slate-400 dark:text-slate-500 font-medium' : ''
                }`}
              >
                {highlightText(task.title, searchQuery)}
              </h4>
              {task.description && (
                <p className="text-xs text-slate-400 dark:text-slate-400 leading-normal line-clamp-2 break-words">
                  {highlightText(task.description, searchQuery)}
                </p>
              )}
            </div>
          </div>

          {/* Row 3: Tags */}
          {task.tags && task.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {task.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-50 dark:bg-slate-900 text-slate-400 dark:text-slate-400 border border-slate-200/10 dark:border-slate-800/20"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Row 4: Status / Priority & Due Date Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/40 pt-4 mt-4 text-[11px] font-semibold text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className={`inline-block w-2 h-2 rounded-full ${getStatusDot(task.status)}`} />
            <span className="text-slate-400 dark:text-slate-400 font-medium">{getStatusLabel(task.status)}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${getPriorityColors(task.priority)}`}>
              {task.priority}
            </span>
            <span className="flex items-center gap-1 text-slate-400">
              <Calendar className="w-3.5 h-3.5" />
              {formatFriendlyDate(task.dueDate)}
            </span>
          </div>
        </div>
      </motion.div>
    );
  }

  // --- RENDERING 2: LIST-TABLE ROW VIEW ---
  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      className={`glass-panel p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
        task.completed ? 'opacity-70 border-emerald-500/10 dark:border-emerald-500/5' : 'hover:border-slate-300 dark:hover:border-slate-700/60'
      }`}
    >
      <div className="flex items-start md:items-center gap-3.5 flex-1 min-w-0">
        {/* Complete Checkbox */}
        <button
          onClick={handleToggleComplete}
          className="mt-0.5 md:mt-0 p-1.5 rounded-lg text-slate-300 hover:text-emerald-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors shrink-0 cursor-pointer"
          title={task.completed ? 'Mark Active' : 'Mark Completed'}
        >
          <CheckSquare className={`w-5 h-5 ${task.completed ? 'text-emerald-500 fill-emerald-50 dark:fill-emerald-950/10' : 'text-slate-400'}`} />
        </button>

        {/* Title, description, tags info */}
        <div className="flex-1 min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h4
              className={`font-semibold text-sm text-slate-900 dark:text-white truncate ${
                task.completed ? 'line-through text-slate-400 dark:text-slate-500 font-medium' : ''
              }`}
            >
              {highlightText(task.title, searchQuery)}
            </h4>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 border border-slate-200/30 dark:border-slate-700/20 uppercase">
              {task.category || 'Work'}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${getPriorityColors(task.priority)}`}>
              {task.priority}
            </span>
          </div>
          {task.description && (
            <p className="text-xs text-slate-400 dark:text-slate-400 truncate max-w-xl">
              {highlightText(task.description, searchQuery)}
            </p>
          )}
        </div>
      </div>

      {/* Stats/Badges and Menus wrapper */}
      <div className="flex items-center justify-between md:justify-end gap-5 pl-11 md:pl-0 shrink-0 text-xs">
        {/* Status Dot */}
        <div className="flex items-center gap-1.5 md:w-28">
          <span className={`inline-block w-2 h-2 rounded-full ${getStatusDot(task.status)}`} />
          <span className="text-slate-400 dark:text-slate-400 font-semibold">{getStatusLabel(task.status)}</span>
        </div>

        {/* Due Date */}
        <div className="flex items-center gap-1.5 text-slate-400 font-semibold md:w-32">
          <Calendar className="w-3.5 h-3.5" />
          <span>{formatFriendlyDate(task.dueDate)}</span>
        </div>

        {/* Actions bar */}
        <div className="flex items-center gap-1 relative">
          <button
            onClick={handleToggleFavorite}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-amber-500 transition-colors cursor-pointer"
            title={task.isFavorite ? 'Unfavorite' : 'Favorite'}
          >
            <Star className={`w-4 h-4 ${task.isFavorite ? 'text-amber-400 fill-amber-400' : ''}`} />
          </button>

          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {showMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 top-8 w-40 z-50 bg-white dark:bg-[#12192C] border border-slate-200/70 dark:border-slate-800/70 rounded-xl shadow-xl p-1 text-xs">
                <button
                  onClick={() => {
                    onEdit(task);
                    setShowMenu(false);
                  }}
                  className="w-full text-left p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300 flex items-center gap-2 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit Details
                </button>
                <button
                  onClick={() => {
                    onDuplicate(task);
                    setShowMenu(false);
                  }}
                  className="w-full text-left p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300 flex items-center gap-2 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> Duplicate
                </button>
                <button
                  onClick={() => {
                    onDelete(task._id);
                    setShowMenu(false);
                  }}
                  className="w-full text-left p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 flex items-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Task
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}
