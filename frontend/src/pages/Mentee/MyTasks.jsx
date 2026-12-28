import React, { useState, useEffect } from 'react';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { TaskCard } from '../../components/tasks/TaskCard';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { submissionService, taskService } from '../../services/api';
import { UploadCloud, CheckSquare, Search } from 'lucide-react';

export const MenteeTasks = () => {
  const { currentUser } = useAuth();
  const { toast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [activeTask, setActiveTask] = useState(null);
  const [repoUrl, setRepoUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const data = await taskService.getTasks();
      if (active) setTasks(data);
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmitWork = async (e) => {
    e.preventDefault();
    if (!activeTask) return;
    if (!repoUrl.trim() || !repoUrl.startsWith('http')) {
      toast.error('Please provide a valid URL starting with http or https.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await submissionService.createSubmission({
        task_id: activeTask.id,
        link: repoUrl.trim(),
        note: notes.trim(),
      });
      if (res.success) {
        setTasks((prev) =>
          prev.map((t) => (t.id === activeTask.id ? { ...t, status: 'Submitted' } : t))
        );
        toast.success(`Task "${activeTask.title}" submitted for review!`);
        setActiveTask(null);
        setRepoUrl('');
        setNotes('');
      } else {
        toast.error(res.error || 'Failed to submit task.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    if (filterStatus !== 'ALL' && t.status !== filterStatus) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <DashboardHeader
        title={`My Sprint Tasks • ${currentUser?.name || 'Mentee'}`}
        subtitle="Track deliverables and submit pull request links for mentor review."
      />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#111827] p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 transition-colors">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search deliverables..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-slate-800 dark:text-slate-100 bg-white dark:bg-[#0b0f17]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {['ALL', 'Not Started', 'In Progress', 'Submitted', 'Approved'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                filterStatus === status
                  ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {status === 'ALL' ? 'All Deliverables' : status}
            </button>
          ))}
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks found"
          description={
            search || filterStatus !== 'ALL'
              ? 'No deliverables match your search criteria.'
              : 'You have no active tasks assigned yet.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTasks.map((task) => (
            <div key={task.id} className="flex flex-col">
              <TaskCard task={task} role="MENTEE" />
              {task.status !== 'Approved' && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-2 w-full text-xs"
                  icon={UploadCloud}
                  onClick={() => setActiveTask(task)}
                >
                  {task.status === 'Submitted' ? 'Submit Update' : 'Submit Pull Request'}
                </Button>
              )}
            </div>
          ))}
        </div>
      )}

      {activeTask && (
        <Modal
          isOpen={!!activeTask}
          onClose={() => setActiveTask(null)}
          title={`Submit Work: ${activeTask.title}`}
          subtitle="Provide your repository or live URL for mentor review"
        >
          <form onSubmit={handleSubmitWork} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                GitHub Pull Request / Live URL <span className="text-rose-500">*</span>
              </label>
              <input
                type="url"
                required
                placeholder="https://github.com/..."
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600 dark:bg-[#0b0f17] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Implementation Notes
              </label>
              <textarea
                rows={3}
                placeholder="Explain what changes were made and how to test them..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600 dark:bg-[#0b0f17] dark:text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setActiveTask(null)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" icon={UploadCloud} isLoading={isSubmitting}>
                Submit to Mentor
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
