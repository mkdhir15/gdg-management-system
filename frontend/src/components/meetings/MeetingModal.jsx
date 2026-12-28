import { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { GoogleMeet } from '../common/Icons';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { dashboardService, meetingService, userService } from '../../services/api';
import { isValidGoogleMeetUrl } from '../../utils/meetUtils';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

const to24HourTime = (rawTime) => {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec((rawTime || '').trim());
  if (!match) return rawTime && /^\d{2}:\d{2}$/.test(rawTime) ? rawTime : '17:00';
  let hour = parseInt(match[1], 10);
  const min = match[2];
  const meridiem = match[3].toUpperCase();
  if (meridiem === 'PM' && hour !== 12) hour += 12;
  if (meridiem === 'AM' && hour === 12) hour = 0;
  return `${String(hour).padStart(2, '0')}:${min}`;
};

const MeetingModalForm = ({ meetingToEdit, onClose, onSaved }) => {
  const { currentUser, role } = useAuth();
  const { toast } = useToast();

  const isEditing = Boolean(meetingToEdit);
  const isMentor = role === 'MENTOR';

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDate = tomorrow.toISOString().split('T')[0];

  const [title, setTitle] = useState(meetingToEdit?.title || '');
  const [meetUrl, setMeetUrl] = useState(meetingToEdit?.meetUrl || '');
  const [date, setDate] = useState(meetingToEdit?.date || defaultDate);
  const [time, setTime] = useState(meetingToEdit?.time || '05:00 PM');
  const [targetType, setTargetType] = useState(
    meetingToEdit?.targetType || (isMentor ? 'DOMAIN' : 'ALL')
  );
  const [domainId, setDomainId] = useState(meetingToEdit?.domainId ? String(meetingToEdit.domainId) : '');
  const [selectedMentees, setSelectedMentees] = useState([]);
  const [description, setDescription] = useState(meetingToEdit?.description || '');
  const [domains, setDomains] = useState([]);
  const [availableMentees, setAvailableMentees] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [urlError, setUrlError] = useState('');

  useEffect(() => {
    let active = true;
    const loadOptions = async () => {
      const [dList, mList] = await Promise.all([
        dashboardService.getDomains(),
        userService.getMentees(),
      ]);
      if (active) {
        setDomains(dList);
        setAvailableMentees(mList);
        if (!domainId && dList.length > 0) {
          const matched = dList.find(
            (d) => currentUser?.domain && d.name.toLowerCase() === currentUser.domain.toLowerCase()
          );
          setDomainId(String(matched ? matched.id : dList[0].id));
        }
      }
    };
    loadOptions();
    return () => {
      active = false;
    };
  }, [currentUser?.domain, domainId]);

  const handleUrlChange = (val) => {
    setMeetUrl(val);
    if (!val.trim()) {
      setUrlError('');
    } else if (!isValidGoogleMeetUrl(val)) {
      setUrlError('Must be a valid Google Meet link (e.g. https://meet.google.com/xxx-yyyy-zzz).');
    } else {
      setUrlError('');
    }
  };

  const handleMenteeToggle = (menteeId) => {
    setSelectedMentees((prev) =>
      prev.includes(menteeId) ? prev.filter((id) => id !== menteeId) : [...prev, menteeId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Please enter a meeting title.');
      return;
    }

    if (!isValidGoogleMeetUrl(meetUrl)) {
      setUrlError('Please enter a valid Google Meet link (e.g. https://meet.google.com/abc-defg-hij).');
      toast.error('Invalid Google Meet URL format.');
      return;
    }

    if (!date) {
      toast.error('Please select a meeting date.');
      return;
    }

    setIsSubmitting(true);
    try {
      const startsAt = `${date}T${to24HourTime(time)}:00`;
      const normalizedTarget = targetType === 'SPECIFIC' ? 'INDIVIDUAL' : targetType;
      const payload = {
        title: title.trim(),
        meeting_link: meetUrl.trim(),
        starts_at: startsAt,
        target_type: normalizedTarget,
        domain_id: normalizedTarget !== 'ALL' && domainId ? Number(domainId) : null,
        participant_ids: normalizedTarget === 'INDIVIDUAL' ? selectedMentees : [],
        description: description.trim(),
      };

      if (isEditing) {
        const res = await meetingService.updateMeeting(meetingToEdit.id, payload);
        if (res.success) {
          toast.success('Meeting details updated successfully.');
          if (onSaved) onSaved(res.meeting);
          onClose();
        } else {
          toast.error(res.error || 'Failed to update meeting.');
        }
      } else {
        const res = await meetingService.createMeeting(payload);
        if (res.success) {
          toast.success('Google Meet session scheduled and shared successfully.');
          if (onSaved) onSaved(res.meeting);
          onClose();
        } else {
          toast.error(res.error || 'Failed to schedule meeting.');
        }
      }
    } catch (err) {
      toast.error(err.message || 'An error occurred while saving the meeting.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/40 text-xs text-blue-900 dark:text-blue-200 flex items-start gap-2.5">
        <GoogleMeet className="w-4 h-4 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-semibold block mb-0.5">Google Meet Link Sharing</span>
          Paste an existing Google Meet link (e.g. from meet.google.com).
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Meeting Title <span className="text-rose-500">*</span>
        </label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Web Track • Sprint Architecture Review"
          className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-slate-800 dark:text-slate-100 bg-white dark:bg-[#0b0f17]"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Google Meet URL <span className="text-rose-500">*</span>
          </label>
          {meetUrl && !urlError && (
            <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Valid Google Meet domain
            </span>
          )}
        </div>
        <input
          type="text"
          required
          value={meetUrl}
          onChange={(e) => handleUrlChange(e.target.value)}
          placeholder="https://meet.google.com/abc-defg-hij"
          className={`w-full px-3 py-2 text-xs border ${
            urlError
              ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500'
              : 'border-slate-300 dark:border-slate-700 focus:border-blue-600 focus:ring-blue-600'
          } rounded-lg focus:outline-none focus:ring-1 text-slate-800 dark:text-slate-100 bg-white dark:bg-[#0b0f17] font-mono`}
        />
        {urlError && (
          <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> {urlError}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Date <span className="text-rose-500">*</span>
          </label>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600 bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Start Time <span className="text-rose-500">*</span>
          </label>
          <select
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600 bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100"
          >
            <option value="10:00 AM">10:00 AM</option>
            <option value="11:30 AM">11:30 AM</option>
            <option value="02:00 PM">02:00 PM</option>
            <option value="03:30 PM">03:30 PM</option>
            <option value="04:00 PM">04:00 PM</option>
            <option value="05:00 PM">05:00 PM</option>
            <option value="05:30 PM">05:30 PM</option>
            <option value="06:00 PM">06:00 PM</option>
            <option value="07:00 PM">07:00 PM</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
          Target Audience &amp; Mentoring Group
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {!isMentor && (
            <button
              type="button"
              onClick={() => setTargetType('ALL')}
              className={`py-2 px-3 text-xs font-semibold rounded-lg border text-left transition-colors ${
                targetType === 'ALL'
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              All Chapter Tracks
            </button>
          )}
          <button
            type="button"
            onClick={() => setTargetType('DOMAIN')}
            className={`py-2 px-3 text-xs font-semibold rounded-lg border text-left transition-colors ${
              targetType === 'DOMAIN'
                ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            Domain Track
          </button>
          <button
            type="button"
            onClick={() => setTargetType('SPECIFIC')}
            className={`py-2 px-3 text-xs font-semibold rounded-lg border text-left transition-colors ${
              targetType === 'SPECIFIC'
                ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            Select Specific Mentees
          </button>
        </div>

        {targetType === 'DOMAIN' && domains.length > 0 && (
          <div className="pt-2">
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Select Track Domain
            </label>
            <select
              value={domainId}
              onChange={(e) => setDomainId(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0b0f17] text-slate-800 dark:text-slate-100"
            >
              {domains.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} Track
                </option>
              ))}
            </select>
          </div>
        )}

        {targetType === 'SPECIFIC' && (
          <div className="pt-2">
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Select Invited Mentees ({selectedMentees.length} selected)
            </label>
            <div className="max-h-36 overflow-y-auto p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0b0f17] divide-y divide-slate-100 dark:divide-slate-800/60">
              {availableMentees.map((mentee) => {
                const isChecked = selectedMentees.includes(mentee.id);
                return (
                  <label
                    key={mentee.id}
                    className="flex items-center justify-between p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800/40 rounded cursor-pointer text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleMenteeToggle(mentee.id)}
                        className="rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span className="font-medium text-slate-900 dark:text-white">
                        {mentee.name}
                      </span>
                      {mentee.domain && (
                        <span className="text-[10px] text-slate-400">({mentee.domain})</span>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Meeting Agenda &amp; Guidance Notes (Optional)
        </label>
        <textarea
          rows="3"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Key discussion points or review links..."
          className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-slate-800 dark:text-slate-100 bg-white dark:bg-[#0b0f17]"
        />
      </div>

      <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
        <Button type="button" variant="outline" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={isSubmitting || Boolean(urlError)}>
          {isSubmitting ? 'Saving...' : isEditing ? 'Update Meeting' : 'Save & Share Meeting'}
        </Button>
      </div>
    </form>
  );
};

export const MeetingModal = ({ isOpen, onClose, meetingToEdit = null, onSaved }) => {
  if (!isOpen) return null;
  const isEditing = Boolean(meetingToEdit);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Google Meet Sync' : 'Schedule & Share Google Meet'}
      subtitle={
        isEditing
          ? 'Update the meeting date, link, or agenda for participants.'
          : 'Create a meeting record and share the Google Meet link with authorized mentees.'
      }
    >
      <MeetingModalForm
        key={meetingToEdit?.id || 'new-meeting'}
        meetingToEdit={meetingToEdit}
        onClose={onClose}
        onSaved={onSaved}
      />
    </Modal>
  );
};
