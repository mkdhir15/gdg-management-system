import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useToast } from '../../context/ToastContext';
import { dashboardService, taskService, userService } from '../../services/api';

export const CreateTaskModal = ({ isOpen, onClose, onTaskCreated, defaultAssignees = [] }) => {
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [menteeId, setMenteeId] = useState('');
  const [domainId, setDomainId] = useState('');
  const [deadline, setDeadline] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [mentees, setMentees] = useState(defaultAssignees);
  const [domains, setDomains] = useState([]);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const loadOptions = async () => {
      const [mList, dList] = await Promise.all([
        defaultAssignees.length > 0 ? Promise.resolve(defaultAssignees) : userService.getMentees(),
        dashboardService.getDomains(),
      ]);
      if (active) {
        setMentees(mList);
        setDomains(dList);
        if (!domainId && dList.length > 0) {
          setDomainId(String(dList[0].id));
        }
      }
    };
    loadOptions();
    return () => {
      active = false;
    };
  }, [isOpen, defaultAssignees, domainId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!title.trim()) errs.title = 'Task title is required.';
    if (!menteeId) errs.menteeId = 'Please select a mentee to assign.';
    if (!domainId) errs.domainId = 'Please select a domain.';

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const res = await taskService.createTask({
        title: title.trim(),
        description: description.trim(),
        mentee_id: Number(menteeId),
        domain_id: Number(domainId),
        due_date: deadline || null,
        priority,
      });

      if (res.success && res.task) {
        if (onTaskCreated) onTaskCreated(res.task);
        toast.success(`Task "${res.task.title}" assigned successfully.`);
        onClose();
        setTitle('');
        setDescription('');
        setMenteeId('');
        setDeadline('');
        setPriority('MEDIUM');
      } else {
        toast.error(res.error || 'Failed to create task.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Assign Sprint Deliverable"
      subtitle="Create a tracked milestone task for your student mentees"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Task Title <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Implement Responsive Sidebar Navigation"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`w-full px-3 py-2 text-xs border rounded-lg bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 ${
              errors.title
                ? 'border-rose-300 focus:ring-rose-200'
                : 'border-slate-200 dark:border-slate-700 focus:ring-blue-100 dark:focus:ring-blue-900/50 focus:border-blue-600'
            }`}
          />
          {errors.title && <p className="text-[11px] text-rose-500 mt-1">{errors.title}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Assign To Mentee <span className="text-rose-500">*</span>
            </label>
            <select
              value={menteeId}
              onChange={(e) => {
                setMenteeId(e.target.value);
                const selected = mentees.find((m) => String(m.id) === e.target.value);
                if (selected?.domainId) setDomainId(String(selected.domainId));
              }}
              className={`w-full px-3 py-2 text-xs border rounded-lg bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 ${
                errors.menteeId
                  ? 'border-rose-300 focus:ring-rose-200'
                  : 'border-slate-200 dark:border-slate-700 focus:ring-blue-100 dark:focus:ring-blue-900/50 focus:border-blue-600'
              }`}
            >
              <option value="">Select a student mentee...</option>
              {mentees.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} {m.domain ? `(${m.domain})` : ''}
                </option>
              ))}
            </select>
            {errors.menteeId && <p className="text-[11px] text-rose-500 mt-1">{errors.menteeId}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Domain Track <span className="text-rose-500">*</span>
            </label>
            <select
              value={domainId}
              onChange={(e) => setDomainId(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
            >
              <option value="">Select domain...</option>
              {domains.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            {errors.domainId && <p className="text-[11px] text-rose-500 mt-1">{errors.domainId}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Priority Level
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
            >
              <option value="LOW">Low Priority</option>
              <option value="MEDIUM">Medium Priority</option>
              <option value="HIGH">High Priority</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Milestone Deadline
            </label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Task Guidelines &amp; Instructions
          </label>
          <textarea
            rows="3"
            placeholder="Specify expectations, pull request requirements, or reference docs..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
          />
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2.5">
          <Button variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit" isLoading={isSubmitting}>
            Assign Task
          </Button>
        </div>
      </form>
    </Modal>
  );
};
