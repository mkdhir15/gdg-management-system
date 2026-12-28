import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { ProfileAvatar } from '../../components/common/ProfileAvatar';
import { userService } from '../../services/api';
import { Mail, GraduationCap, MessageSquare } from 'lucide-react';

export const MenteeMentor = () => {
  const [mentorsList, setMentorsList] = useState([]);
  const [domains, setDomains] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const res = await userService.getMyMentor();
      if (active) {
        setMentorsList(res.mentors || []);
        setDomains(res.domains || []);
        setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const domainName = mentorsList[0]?.domain || domains[0]?.name || '';

  return (
    <div className="space-y-6 max-w-4xl">
      <DashboardHeader
        title={
          mentorsList.length > 1
            ? `My Mentors${domainName ? ` • ${domainName}` : ''}`
            : mentorsList.length === 1
            ? `My Mentor • ${mentorsList[0].name}`
            : 'My Mentor'
        }
        subtitle={
          domainName
            ? `Direct technical steering for the ${domainName} Track.`
            : 'Assigned mentoring relationship details.'
        }
      />

      {loading ? (
        <Card className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          Loading mentor assignment...
        </Card>
      ) : mentorsList.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No mentor assigned yet"
          description="Your mentor pairing has not been configured yet by the chapter lead."
        />
      ) : (
        <div className="space-y-6">
          {mentorsList.map((mentor) => (
            <Card key={mentor.id} className="p-6 border-slate-200 dark:border-slate-800">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pb-6 border-b border-slate-100 dark:border-slate-800">
                <ProfileAvatar
                  src={mentor.avatar || mentor.profileImage}
                  name={mentor.name}
                  role={mentor.role}
                  size="xl"
                  className="ring-4 ring-blue-500/20 rounded-2xl shadow-xs"
                />
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 mb-2">
                    <GraduationCap className="w-3.5 h-3.5" /> Technical Mentor
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">{mentor.name}</h2>
                  {mentor.domain && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">{mentor.domain}</p>
                  )}
                  {mentor.department && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">{mentor.department}</p>
                  )}
                </div>
              </div>

              <div className="py-6 space-y-4">
                {mentor.bio && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                      About &amp; Mentoring Focus
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {mentor.bio}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-100 dark:border-slate-800 flex items-center gap-3">
                    <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-semibold uppercase">
                        Email Channel
                      </span>
                      <span className="text-xs text-slate-700 dark:text-slate-200 font-medium truncate block">
                        {mentor.email}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-3">
                <Link to="/mentee/meetings">
                  <Button size="sm" icon={MessageSquare}>
                    View Mentoring Syncs
                  </Button>
                </Link>
                <Link to="/mentee/topics">
                  <Button size="sm" variant="outline">
                    View Track Syllabus Topics
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
