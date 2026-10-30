import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { PillBadge } from '../common/PillBadge';
import { AlertCircle, ShieldAlert, CheckCircle2, Lock } from 'lucide-react';

export const IssueModal = ({
  isOpen,
  onClose,
  type = 'meeting_issue', // 'meeting_issue' | 'confidential_complaint'
  onSubmit,
}) => {
  const isComplaint = type === 'confidential_complaint';

  const [formData, setFormData] = useState({
    title: '',
    category: isComplaint ? 'MENTEE_INACTIVITY' : 'LINK_ISSUE',
    targetMember: '',
    meetingTitle: '',
    priority: 'NORMAL',
    description: '',
  });

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit({
        ...formData,
        type,
        createdAt: new Date().toISOString(),
      });
    }
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1500);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isComplaint ? 'Raise Confidential Complaint' : 'Raise Meeting Issue'}
      size="md"
    >
      {submitted ? (
        <div className="py-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 flex items-center justify-center mx-auto text-[#0F9D58]">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
            {isComplaint ? 'Confidential Report Logged' : 'Meeting Issue Submitted'}
          </h4>
          <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-sm mx-auto">
            {isComplaint
              ? 'Your report has been encrypted and routed strictly to Chapter Leads and Admins. Mentees cannot see this.'
              : 'Your issue was forwarded to your Mentor and Chapter Operations for quick resolution.'}
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          {/* Security Banner for Confidential Complaints */}
          {isComplaint ? (
            <div className="p-3 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-amber-600 dark:text-[#F4B400] shrink-0 mt-0.5" />
              <div>
                <strong className="font-semibold">Isolated Mentor Channel:</strong> Visible ONLY to Mentors, Chapter Lead, and System Admin. Strictly hidden from all mentees.
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50 dark:bg-blue-950/30 text-blue-800 dark:text-blue-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#1A73E8] shrink-0 mt-0.5" />
              <div>
                Report technical obstacles, invalid Google Meet URLs, or scheduling conflicts directly to Chapter Coordinators.
              </div>
            </div>
          )}

          {/* Issue / Complaint Subject */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
              {isComplaint ? 'Complaint Subject / Incident Summary' : 'Issue Summary'}
            </label>
            <input
              type="text"
              required
              placeholder={isComplaint ? 'e.g. Unresponsive mentee during Sprint 2 reviews' : 'e.g. Google Meet link returned 404 / expired'}
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#181C1F] text-slate-900 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#1A73E8]"
            />
          </div>

          {/* Conditional Target Member or Meeting select */}
          {isComplaint ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                  Concerned Mentee / Member
                </label>
                <input
                  type="text"
                  placeholder="e.g. Vanshika / Mohit"
                  value={formData.targetMember}
                  onChange={(e) => setFormData({ ...formData, targetMember: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#181C1F] text-slate-900 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#1A73E8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                  Priority Level
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#181C1F] text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-[#1A73E8]"
                >
                  <option value="NORMAL">Normal Priority</option>
                  <option value="URGENT">Urgent - Escalate to Lead</option>
                </select>
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Affected Meeting / Sprint
              </label>
              <input
                type="text"
                placeholder="e.g. Web Dev Sprint Sync #3 or Harshit's Office Hours"
                value={formData.meetingTitle}
                onChange={(e) => setFormData({ ...formData, meetingTitle: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#181C1F] text-slate-900 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#1A73E8]"
              />
            </div>
          )}

          {/* Category Select */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#181C1F] text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-[#1A73E8]"
            >
              {isComplaint ? (
                <>
                  <option value="MENTEE_INACTIVITY">Mentee Disengagement / Inactivity</option>
                  <option value="CODE_PLAGIARISM">Plagiarism / Unoriginal Submissions</option>
                  <option value="COMMUNICATION">Unprofessional Communication</option>
                  <option value="OTHER">Other Operational Concern</option>
                </>
              ) : (
                <>
                  <option value="LINK_ISSUE">Google Meet Link Inaccessible / Expired</option>
                  <option value="SCHEDULE_CONFLICT">Time Conflict / Need Reschedule</option>
                  <option value="MENTOR_ABSENT">Mentor Unavailable at Scheduled Time</option>
                  <option value="AUDIO_VIDEO">Audio / Video Connectivity Problem</option>
                  <option value="OTHER">Other Operational Issue</option>
                </>
              )}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
              Detailed Statement / Context
            </label>
            <textarea
              rows={4}
              required
              placeholder="Provide specific details so chapter coordinators can address this immediately..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#181C1F] text-slate-900 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#1A73E8]"
            />
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              pill
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant={isComplaint ? 'danger' : 'primary'}
              size="sm"
              pill
            >
              {isComplaint ? 'Submit Confidential Report' : 'Submit Issue'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
