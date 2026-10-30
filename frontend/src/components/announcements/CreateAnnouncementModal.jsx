import { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { announcementService } from '../../services/api';

const AnnouncementModalForm = ({
  announcementToEdit = null,
  onClose,
  onAnnouncementSaved,
}) => {
  const { toast } = useToast();
  const { currentUser, role } = useAuth();
  const isEditing = Boolean(announcementToEdit);

  const [title, setTitle] = useState(announcementToEdit?.title || '');
  const [category, setCategory] = useState(
    announcementToEdit?.category || 'Academic / Mentoring'
  );
  const [priority, setPriority] = useState(
    announcementToEdit?.priority || (announcementToEdit?.badge === 'Important' ? 'Important' : 'Normal')
  );
  const [audience, setAudience] = useState(
    announcementToEdit?.audience || 'All Members'
  );
  const [pinned, setPinned] = useState(Boolean(announcementToEdit?.pinned));
  const [content, setContent] = useState(announcementToEdit?.content || '');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!title.trim()) errs.title = 'Announcement title is required.';
    if (!content.trim()) errs.content = 'Message content cannot be blank.';

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const payload = {
        title: title.trim(),
        category,
        priority,
        audience,
        pinned,
        content: content.trim(),
        author: announcementToEdit?.author || currentUser?.name || 'GDG MMDU Administration',
        role: announcementToEdit?.role || (role === 'ADMIN' ? 'GDG Admin' : 'GDG Lead'),
      };

      if (isEditing) {
        const res = await announcementService.updateAnnouncement(
          announcementToEdit.id,
          payload,
          role
        );
        if (res.success) {
          toast.success(`Announcement "${res.announcement.title}" updated successfully.`);
          if (onAnnouncementSaved) onAnnouncementSaved(res.announcement);
          onClose();
        } else {
          toast.error(res.error || 'Failed to update announcement.');
        }
      } else {
        const res = await announcementService.createAnnouncement(payload, role);
        if (res.success) {
          toast.success('Announcement broadcasted to chapter successfully.');
          if (onAnnouncementSaved) onAnnouncementSaved(res.announcement);
          onClose();
        } else {
          toast.error(res.error || 'Failed to publish announcement.');
        }
      }
    } catch (err) {
      toast.error(err.message || 'An error occurred while saving announcement.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Title */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Announcement Title <span className="text-rose-500">*</span>
        </label>
        <input
          type="text"
          placeholder="e.g. Sprint 3 Code Review Submission Window Open"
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

      {/* Category, Priority & Audience */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/50"
          >
            <option value="Academic / Mentoring">Academic / Mentoring</option>
            <option value="Event / Study Jam">Event / Study Jam</option>
            <option value="Competition">Solution Challenge</option>
            <option value="General Notice">General Chapter Notice</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Priority
          </label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/50"
          >
            <option value="Normal">Normal</option>
            <option value="Important">Important</option>
            <option value="Urgent">Urgent Broadcast</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Audience Scope
          </label>
          <select
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/50"
          >
            <option value="All Members">All Members</option>
            <option value="Mentors & Mentees">Mentors & Mentees</option>
            <option value="Mentees Only">Mentees Only</option>
            <option value="Core Leads">Core Chapter Leads</option>
          </select>
        </div>
      </div>

      {/* Pin to Top Checkbox */}
      <div className="flex items-center gap-2 pt-1">
        <input
          type="checkbox"
          id="pinned-announcement"
          checked={pinned}
          onChange={(e) => setPinned(e.target.checked)}
          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
        />
        <label
          htmlFor="pinned-announcement"
          className="text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
        >
          Pin to Top of Chapter Notice Board
        </label>
      </div>

      {/* Content */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Announcement Content <span className="text-rose-500">*</span>
        </label>
        <textarea
          rows="4"
          placeholder="Type your announcement details, instructions, links, or expectations..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className={`w-full px-3 py-2 text-xs border rounded-lg bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 ${
            errors.content
              ? 'border-rose-300 focus:ring-rose-200'
              : 'border-slate-200 dark:border-slate-700 focus:ring-blue-100 dark:focus:ring-blue-900/50 focus:border-blue-600'
          }`}
        />
        {errors.content && <p className="text-[11px] text-rose-500 mt-1">{errors.content}</p>}
      </div>

      {/* Actions */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2.5">
        <Button variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button variant="primary" size="sm" type="submit" isLoading={isSubmitting}>
          {isEditing ? 'Update Announcement' : 'Publish Announcement'}
        </Button>
      </div>
    </form>
  );
};

export const CreateAnnouncementModal = ({
  isOpen,
  onClose,
  announcementToEdit = null,
  onAnnouncementCreated,
  onAnnouncementSaved,
}) => {
  if (!isOpen) return null;
  const isEditing = Boolean(announcementToEdit);

  const handleSaved = (ann) => {
    if (onAnnouncementSaved) onAnnouncementSaved(ann);
    if (onAnnouncementCreated) onAnnouncementCreated(ann);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Announcement' : 'Broadcast Announcement'}
      subtitle={
        isEditing
          ? 'Update the official broadcast notice or audience targeting.'
          : 'Publish an official broadcast to all students, mentors, and chapter leads.'
      }
    >
      <AnnouncementModalForm
        key={announcementToEdit?.id || 'new-announcement'}
        announcementToEdit={announcementToEdit}
        onClose={onClose}
        onAnnouncementSaved={handleSaved}
      />
    </Modal>
  );
};

export const AnnouncementModal = CreateAnnouncementModal;
