import React, { useState } from 'react';
import { PillBadge } from '../common/PillBadge';
import { Button } from '../common/Button';
import { GitPullRequest, ExternalLink, CheckCircle2, Clock, AlertTriangle, Search, Filter } from 'lucide-react';

export const TaskTable = ({
  tasks = [],
  role = 'mentee',
  onSubmitPR,
  onReviewPR,
}) => {
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const statusVariantMap = {
    'COMPLETED': 'green',
    'REVIEW': 'yellow',
    'IN_PROGRESS': 'blue',
    'PENDING': 'neutral',
    'CHANGES_REQUESTED': 'red',
  };

  const statusLabelMap = {
    'COMPLETED': 'Completed',
    'REVIEW': 'Under Review',
    'IN_PROGRESS': 'In Progress',
    'PENDING': 'To Do',
    'CHANGES_REQUESTED': 'Needs Changes',
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesFilter = filter === 'ALL' || task.status === filter;
    const matchesSearch =
      task.title?.toLowerCase().includes(search.toLowerCase()) ||
      task.domain?.toLowerCase().includes(search.toLowerCase()) ||
      task.assignee?.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="rounded-xl border border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#121517] overflow-hidden shadow-xs transition-colors">
      {/* Header with Search and Filter Tabs */}
      <div className="p-4 border-b border-slate-200 dark:border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'ALL', label: 'All Tasks' },
            { id: 'IN_PROGRESS', label: 'In Progress' },
            { id: 'REVIEW', label: 'Under Review' },
            { id: 'COMPLETED', label: 'Completed' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                filter === tab.id
                  ? 'bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-semibold'
                  : 'bg-slate-100 dark:bg-zinc-850 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
          <input
            type="text"
            placeholder="Search tasks or assignees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#181C1F] text-slate-900 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#1A73E8]"
          />
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-[#181C1F] border-b border-slate-200 dark:border-zinc-800 text-[11px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">Task & Deliverable</th>
              <th className="px-4 py-3">Domain</th>
              <th className="px-4 py-3">Assignee</th>
              <th className="px-4 py-3">Sprint / Due</th>
              <th className="px-4 py-3">PR Submission</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60 text-slate-700 dark:text-zinc-300">
            {filteredTasks.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-4 py-8 text-center text-slate-500 dark:text-zinc-500">
                  No sprint tasks found matching criteria.
                </td>
              </tr>
            ) : (
              filteredTasks.map((task) => (
                <tr
                  key={task.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-zinc-850/50 transition-colors"
                >
                  <td className="px-4 py-3.5 max-w-xs">
                    <div className="font-semibold text-slate-900 dark:text-zinc-100 truncate">
                      {task.title}
                    </div>
                    {task.description && (
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400 line-clamp-1 mt-0.5">
                        {task.description}
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="font-medium text-slate-600 dark:text-zinc-400">
                      {task.domain}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-zinc-800 flex items-center justify-center font-bold text-[10px] text-slate-700 dark:text-zinc-300">
                        {task.assignee ? task.assignee.charAt(0) : 'M'}
                      </div>
                      <span className="font-medium">{task.assignee || 'Unassigned'}</span>
                    </div>
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="font-mono text-slate-500 dark:text-zinc-400">
                      {task.sprint || task.dueDate || 'Sprint 2'}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    {task.prUrl ? (
                      <a
                        href={task.prUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#1A73E8] hover:underline font-mono text-[11px]"
                      >
                        <GitPullRequest className="w-3.5 h-3.5" />
                        <span>#{task.prNumber || 'PR-42'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-slate-400 dark:text-zinc-500 italic text-[11px]">
                        Not submitted
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <PillBadge
                      variant={statusVariantMap[task.status] || 'neutral'}
                      size="xs"
                      dot
                    >
                      {statusLabelMap[task.status] || task.status}
                    </PillBadge>
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap text-right">
                    {role === 'mentor' ? (
                      <Button
                        variant="secondary"
                        size="xs"
                        pill
                        onClick={() => onReviewPR && onReviewPR(task)}
                      >
                        Review PR
                      </Button>
                    ) : (
                      <Button
                        variant={task.prUrl ? 'outline' : 'primary'}
                        size="xs"
                        pill
                        onClick={() => onSubmitPR && onSubmitPR(task)}
                      >
                        {task.prUrl ? 'Update PR' : 'Submit PR'}
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
