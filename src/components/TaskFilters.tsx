/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Search,
  Grid,
  List,
  SlidersHorizontal,
  X,
  Filter,
} from 'lucide-react';

interface FiltersState {
  search: string;
  category: string;
  status: string;
  priority: string;
  sortBy: string;
}

interface TaskFiltersProps {
  filters: FiltersState;
  onChangeFilters: (filters: FiltersState) => void;
  viewMode: 'grid' | 'list';
  onChangeViewMode: (mode: 'grid' | 'list') => void;
}

export default function TaskFilters({
  filters,
  onChangeFilters,
  viewMode,
  onChangeViewMode,
}: TaskFiltersProps) {
  const categories = ['All', 'Work', 'Engineering', 'Personal', 'QA', 'Design', 'Finance', 'Health'];
  const statuses = [
    { value: 'all', label: 'All Statuses' },
    { value: 'backlog', label: 'Backlog' },
    { value: 'todo', label: 'To Do' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
  ];
  const priorities = [
    { value: 'all', label: 'All Priorities' },
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'urgent', label: 'Urgent' },
  ];
  const sortOptions = [
    { value: 'newest', label: 'Newest Created' },
    { value: 'oldest', label: 'Oldest Created' },
    { value: 'priority', label: 'Priority (Urgent → Low)' },
    { value: 'deadline', label: 'Deadline (Closest → Furthest)' },
    { value: 'alphabetical', label: 'Alphabetical (A → Z)' },
  ];

  // Helper to update specific filter keys
  const updateFilter = (key: keyof FiltersState, value: string) => {
    onChangeFilters({
      ...filters,
      [key]: value,
    });
  };

  const handleClearFilters = () => {
    onChangeFilters({
      search: '',
      category: 'All',
      status: 'all',
      priority: 'all',
      sortBy: 'newest',
    });
  };

  const hasActiveFilters =
    filters.search !== '' ||
    filters.category !== 'All' ||
    filters.status !== 'all' ||
    filters.priority !== 'all' ||
    filters.sortBy !== 'newest';

  return (
    <div className="space-y-4">
      {/* 1. Primary Row: Search & Layout Mode controls */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch justify-between">
        {/* Search Bar */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            placeholder="Search tasks title or description... (Press 'F' to focus)"
            id="task-search-input"
            className="w-full pl-10 pr-10 py-2.5 bg-white dark:bg-[#0E1322] border border-slate-200/80 dark:border-slate-800/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:border-indigo-500 transition-all shadow-sm"
          />
          {filters.search && (
            <button
              onClick={() => updateFilter('search', '')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filters Select boxes */}
        <div className="flex flex-wrap md:flex-nowrap items-center gap-2">
          {/* Status Select */}
          <div className="relative flex-1 sm:flex-initial">
            <select
              value={filters.status}
              onChange={(e) => updateFilter('status', e.target.value)}
              className="w-full sm:w-40 px-3 py-2.5 bg-white dark:bg-[#0E1322] border border-slate-200/80 dark:border-slate-800/80 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 focus:outline-none focus:border-indigo-500 cursor-pointer shadow-sm"
            >
              {statuses.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Priority Select */}
          <div className="relative flex-1 sm:flex-initial">
            <select
              value={filters.priority}
              onChange={(e) => updateFilter('priority', e.target.value)}
              className="w-full sm:w-40 px-3 py-2.5 bg-white dark:bg-[#0E1322] border border-slate-200/80 dark:border-slate-800/80 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 focus:outline-none focus:border-indigo-500 cursor-pointer shadow-sm"
            >
              {priorities.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Sorting Select */}
          <div className="relative flex-1 sm:flex-initial">
            <select
              value={filters.sortBy}
              onChange={(e) => updateFilter('sortBy', e.target.value)}
              className="w-full sm:w-44 px-3 py-2.5 bg-white dark:bg-[#0E1322] border border-slate-200/80 dark:border-slate-800/80 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 focus:outline-none focus:border-indigo-500 cursor-pointer shadow-sm"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Layout Mode Button Toggles */}
          <div className="flex items-center gap-1 border border-slate-200/60 dark:border-slate-800/60 p-1 rounded-xl bg-white dark:bg-[#0E1322] shadow-sm">
            <button
              onClick={() => onChangeViewMode('grid')}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-indigo-50 dark:bg-indigo-950/40 text-primary dark:text-indigo-400 border border-indigo-100/30 dark:border-indigo-900/10'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
              title="Grid / Kanban layout"
            >
              <Grid className="w-4.5 h-4.5" />
            </button>
            <button
              onClick={() => onChangeViewMode('list')}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-indigo-50 dark:bg-indigo-950/40 text-primary dark:text-indigo-400 border border-indigo-100/30 dark:border-indigo-900/10'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
              title="Table / List layout"
            >
              <List className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Secondary Row: Category Pills Scroll Bar */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/20 pb-1">
        <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none flex-1 min-w-0">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0 hidden sm:inline" />
          {categories.map((cat) => {
            const isSelected = filters.category === cat;
            return (
              <button
                key={cat}
                onClick={() => updateFilter('category', cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-indigo-50 dark:bg-indigo-950/30 text-primary dark:text-indigo-400 border-indigo-100/60 dark:border-indigo-900/40 font-bold'
                    : 'bg-transparent text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 border-transparent'
                }`}
              >
                {cat === 'All' ? 'All Categories' : cat}
              </button>
            );
          })}
        </div>

        {/* Clear Filter trigger if active */}
        {hasActiveFilters && (
          <button
            onClick={handleClearFilters}
            className="text-[10px] text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 font-bold flex items-center gap-1 shrink-0 px-2 py-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/10 cursor-pointer"
          >
            Clear Filters ({hasActiveFilters ? 'Active' : ''})
          </button>
        )}
      </div>
    </div>
  );
}
