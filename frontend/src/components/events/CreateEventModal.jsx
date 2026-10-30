import { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { eventService } from '../../services/api';

const EventModalForm = ({ eventToEdit = null, onClose, onEventSaved }) => {
  const { toast } = useToast();
  const { role } = useAuth();
  const isEditing = Boolean(eventToEdit);

  const [title, setTitle] = useState(eventToEdit?.title || '');
  const [date, setDate] = useState(eventToEdit?.date || '');
  const [time, setTime] = useState(eventToEdit?.time || '10:00 AM - 01:00 PM IST');
  const [location, setLocation] = useState(
    eventToEdit?.location || 'Central Auditorium, MMDU Mullana'
  );
  const [mode, setMode] = useState(eventToEdit?.mode || 'In-Person');
  const [type, setType] = useState(eventToEdit?.type || 'Workshop');
  const [speaker, setSpeaker] = useState(eventToEdit?.speaker || '');
  const [capacity, setCapacity] = useState(eventToEdit?.capacity || 150);
  const [description, setDescription] = useState(eventToEdit?.description || '');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!title.trim()) errs.title = 'Event title is required.';
    if (!date) errs.date = 'Event date is required.';
    if (!location.trim()) errs.location = 'Location or virtual meeting link is required.';

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const payload = {
        title: title.trim(),
        date,
        time,
        location: location.trim(),
        mode,
        type,
        speaker: speaker.trim() || 'Chapter Mentors & Leads',
        capacity: Number(capacity) || 150,
        description:
          description.trim() ||
          'Join us for this exciting Google Developer Groups MMDU chapter session.',
      };

      if (isEditing) {
        const res = await eventService.updateEvent(eventToEdit.id, payload, role);
        if (res.success) {
          toast.success(`Event "${res.event.title}" updated successfully.`);
          if (onEventSaved) onEventSaved(res.event);
          onClose();
        } else {
          toast.error(res.error || 'Failed to update event.');
        }
      } else {
        const res = await eventService.createEvent(payload, role);
        if (res.success) {
          toast.success(`Event "${res.event.title}" published successfully.`);
          if (onEventSaved) onEventSaved(res.event);
          onClose();
        } else {
          toast.error(res.error || 'Failed to publish event.');
        }
      }
    } catch (err) {
      toast.error(err.message || 'An error occurred while saving the event.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Title */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Event Title <span className="text-rose-500">*</span>
        </label>
        <input
          type="text"
          placeholder="e.g. Flutter Forward Extended: Building Responsive Multiplatform Apps"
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

      {/* Date, Time, Format & Type */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Date <span className="text-rose-500">*</span>
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={`w-full px-3 py-2 text-xs border rounded-lg bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 ${
              errors.date
                ? 'border-rose-300 focus:ring-rose-200'
                : 'border-slate-200 dark:border-slate-700 focus:ring-blue-100 dark:focus:ring-blue-900/50 focus:border-blue-600'
            }`}
          />
          {errors.date && <p className="text-[11px] text-rose-500 mt-1">{errors.date}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Time Slot
          </label>
          <input
            type="text"
            placeholder="e.g. 10:00 AM - 04:30 PM IST"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/50"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Event Type
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/50"
          >
            <option value="Workshop">Workshop</option>
            <option value="Conference">Conference / Summit</option>
            <option value="Masterclass">Masterclass</option>
            <option value="Mentoring Sync">Mentoring Sync</option>
            <option value="Hackathon">Hackathon</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Delivery Mode
          </label>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/50"
          >
            <option value="In-Person">In-Person</option>
            <option value="Virtual">Virtual (Google Meet)</option>
            <option value="Hybrid">Hybrid</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Attendee Capacity
          </label>
          <input
            type="number"
            min="10"
            max="1000"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/50"
          />
        </div>
      </div>

      {/* Speaker & Venue */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Venue / Link <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Lab 4, Engineering Block, MMDU"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={`w-full px-3 py-2 text-xs border rounded-lg bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 ${
              errors.location
                ? 'border-rose-300 focus:ring-rose-200'
                : 'border-slate-200 dark:border-slate-700 focus:ring-blue-100 dark:focus:ring-blue-900/50 focus:border-blue-600'
            }`}
          />
          {errors.location && <p className="text-[11px] text-rose-500 mt-1">{errors.location}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Key Speaker(s) / Lead Host
          </label>
          <input
            type="text"
            placeholder="e.g. Poras (AI Mentor) & Harshit"
            value={speaker}
            onChange={(e) => setSpeaker(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/50"
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Event Description & Agenda
        </label>
        <textarea
          rows="3"
          placeholder="Key takeaways, speakers, prerequisites, or student registration instructions..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/50"
        />
      </div>

      {/* Actions */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2.5">
        <Button variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button variant="primary" size="sm" type="submit" isLoading={isSubmitting}>
          {isEditing ? 'Update Event' : 'Publish Event'}
        </Button>
      </div>
    </form>
  );
};

export const CreateEventModal = ({
  isOpen,
  onClose,
  eventToEdit = null,
  onEventCreated,
  onEventSaved,
}) => {
  if (!isOpen) return null;
  const isEditing = Boolean(eventToEdit);

  const handleSaved = (evt) => {
    if (onEventSaved) onEventSaved(evt);
    if (onEventCreated) onEventCreated(evt);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit GDG Event' : 'Create GDG Event'}
      subtitle={
        isEditing
          ? 'Update session details, venue, or schedule for MMDU campus members.'
          : 'Schedule a technical workshop, study jam, or hackathon for MMDU students.'
      }
    >
      <EventModalForm
        key={eventToEdit?.id || 'new-event'}
        eventToEdit={eventToEdit}
        onClose={onClose}
        onEventSaved={handleSaved}
      />
    </Modal>
  );
};

export const EventModal = CreateEventModal;
