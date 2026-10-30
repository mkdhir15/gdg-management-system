import React, { useState, useEffect } from 'react';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { Card } from '../../components/common/Card';
import { useAuth } from '../../context/AuthContext';
import { submissionService } from '../../services/api';
import { GDG_MENTEES } from '../../data/gdgData';
import { MessageSquareQuote } from 'lucide-react';

export const MenteeFeedback = () => {
  const { currentUser } = useAuth();
  const mentee =
    GDG_MENTEES.find(
      (m) => m.id === currentUser?.id || m.name.toLowerCase() === currentUser?.name?.toLowerCase()
    ) || GDG_MENTEES.find((m) => m.name === 'Mohit') || GDG_MENTEES[0];

  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await submissionService.getSubmissions({
        menteeId: mentee.id,
        menteeName: mentee.name,
      });
      setSubmissions(data);
      setLoading(false);
    };
    load();
  }, [mentee.id, mentee.name]);

  const feedbackItems = submissions.filter((s) => s.mentorFeedback);

  return (
    <div className="space-y-6">
      <DashboardHeader
        title={`Mentor Feedback & Evaluations • ${mentee.name}`}
        subtitle={`Review guidance notes and ratings from your mentor ${mentee.mentorName || ''}.`}
      />

      <div className="space-y-4">
        {loading ? (
          <Card className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800">
            Loading evaluations...
          </Card>
        ) : feedbackItems.length === 0 ? (
          <Card className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
            <div className="flex flex-col items-center justify-center gap-2">
              <MessageSquareQuote className="w-8 h-8 text-slate-300 dark:text-slate-600" />
              <p className="font-medium text-slate-700 dark:text-slate-300">No evaluations yet</p>
              <p className="text-slate-400 dark:text-slate-500">
                Feedback and grades from your mentor will appear here once your sprint tasks are reviewed.
              </p>
            </div>
          </Card>
        ) : (
          feedbackItems.map((sub) => (
            <Card key={sub.id} className="p-5 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{sub.taskTitle}</h3>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-800/40">
                  Grade: {sub.score}/100
                </span>
              </div>
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-3">Reviewed on {sub.submittedAt}</p>
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 rounded-lg text-xs text-slate-700 dark:text-slate-200 leading-relaxed italic">
                "{sub.mentorFeedback}"
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
