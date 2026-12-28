import React, { useState, useEffect } from 'react';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ProfileAvatar } from '../../components/common/ProfileAvatar';
import { submissionService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { ExternalLink } from 'lucide-react';
import { Github } from '../../components/common/Icons';

export const MentorSubmissions = () => {
  const { toast } = useToast();
  const [submissions, setSubmissions] = useState([]);
  const [activeSubmission, setActiveSubmission] = useState(null);
  const [reviewNote, setReviewNote] = useState('');
  const [score, setScore] = useState(90);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const data = await submissionService.getSubmissions();
      if (active) setSubmissions(data);
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleOpenReview = (sub) => {
    setActiveSubmission(sub);
    setReviewNote(sub.mentorFeedback || '');
    setScore(sub.score || 85);
  };

  const handleSaveReview = async (statusCode) => {
    if (!activeSubmission) return;
    setIsSaving(true);
    try {
      const res = await submissionService.reviewSubmission(activeSubmission.id, {
        status: statusCode,
        score,
        mentor_feedback: reviewNote,
      });
      if (res.success && res.submission) {
        setSubmissions((prev) =>
          prev.map((s) => (s.id === activeSubmission.id ? res.submission : s))
        );
        toast.success('Submission review saved.');
        setActiveSubmission(null);
      } else {
        toast.error(res.error || 'Could not save review.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Student Code Reviews &amp; Submissions"
        subtitle="Review pull requests, inspect code, and submit mentor feedback."
      />

      {submissions.length === 0 ? (
        <Card className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          No submissions available for review yet.
        </Card>
      ) : (
        <div className="space-y-4">
          {submissions.map((sub) => (
            <Card key={sub.id} className="p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <ProfileAvatar name={sub.menteeName} size="sm" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {sub.taskTitle}
                    </h3>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Submitted by <strong>{sub.menteeName}</strong> on {sub.submittedAt}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {sub.score !== null && sub.score !== undefined && (
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Grade: {sub.score}/100
                    </span>
                  )}
                  <Badge
                    variant={
                      sub.status === 'Approved'
                        ? 'green'
                        : sub.status === 'Under Review' || sub.status === 'Submitted'
                        ? 'yellow'
                        : 'red'
                    }
                    size="sm"
                    dot
                  >
                    {sub.status}
                  </Badge>
                </div>
              </div>

              {sub.notes && (
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-100 dark:border-slate-800 mb-3 text-xs">
                  <strong className="text-slate-700 dark:text-slate-300 block mb-0.5">
                    Mentee Submission Notes:
                  </strong>
                  <p className="text-slate-600 dark:text-slate-400 italic">"{sub.notes}"</p>
                </div>
              )}

              {sub.mentorFeedback && (
                <div className="p-3 bg-blue-50/50 dark:bg-blue-950/30 rounded-lg border border-blue-100 dark:border-blue-900/50 mb-3 text-xs">
                  <strong className="text-blue-900 dark:text-blue-200 block mb-0.5">
                    Your Recorded Feedback:
                  </strong>
                  <p className="text-blue-800 dark:text-blue-300">{sub.mentorFeedback}</p>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {sub.repoUrl && (
                    <a
                      href={sub.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-blue-600 hover:underline inline-flex items-center gap-1 font-semibold"
                    >
                      <Github className="w-3.5 h-3.5" /> Open Submission Link
                    </a>
                  )}
                  {sub.liveUrl && (
                    <a
                      href={sub.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-slate-600 hover:underline inline-flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Staging Preview
                    </a>
                  )}
                </div>

                <Button size="sm" variant="outline" onClick={() => handleOpenReview(sub)}>
                  Grade / Update Review
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {activeSubmission && (
        <Modal
          isOpen={true}
          onClose={() => setActiveSubmission(null)}
          title={`Review: ${activeSubmission.taskTitle}`}
          subtitle={`Student: ${activeSubmission.menteeName}`}
        >
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Evaluation Score (0 - 100)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={score}
                onChange={(e) => setScore(Number(e.target.value))}
                className="w-32 px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg dark:bg-[#0b0f17] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Formative Feedback &amp; Notes
              </label>
              <textarea
                rows={4}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Detail technical strengths or required fixes..."
                className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-white dark:bg-[#0b0f17]"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <Button
                variant="outline"
                size="sm"
                disabled={isSaving}
                onClick={() => handleSaveReview('NEEDS_REVISION')}
              >
                Request Revision
              </Button>
              <Button
                variant="primary"
                size="sm"
                isLoading={isSaving}
                onClick={() => handleSaveReview('APPROVED')}
              >
                Approve
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
