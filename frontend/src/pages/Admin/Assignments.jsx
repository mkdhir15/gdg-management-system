import React, { useState, useEffect } from 'react';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { ProfileAvatar } from '../../components/common/ProfileAvatar';
import {
  GraduationCap,
  Code,
  Server,
  Smartphone,
  Cpu,
  Users,
} from 'lucide-react';
import { userService } from '../../services/api';

export const AdminAssignments = () => {
  const [mentors, setMentors] = useState([]);
  const [relationships, setRelationships] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const [mList, relList] = await Promise.all([
        userService.getMentors(),
        userService.getRelationships(),
      ]);
      if (active) {
        setMentors(mList);
        setRelationships(relList);
        setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const domainIcons = {
    'Web Development': Code,
    'Backend Development': Server,
    'App Development': Smartphone,
    'AI & ML': Cpu,
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Mentor-Mentee Allocation Matrix"
        subtitle="Active mentor-mentee pairings stored in the chapter database."
      />

      {loading ? (
        <Card className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          Loading mentoring allocations...
        </Card>
      ) : mentors.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No mentor allocations found"
          description="Mentors and active mentor-mentee relationships will appear here once configured."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {mentors.map((mentor) => {
            const assigned = relationships
              .filter((r) => r.mentor?.id === mentor.id)
              .map((r) => r.mentee);
            const Icon = domainIcons[mentor.domain] || GraduationCap;

            return (
              <Card key={mentor.id} className="p-5 border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 mb-3">
                  <ProfileAvatar
                    src={mentor.avatar || mentor.profileImage}
                    name={mentor.name}
                    role={mentor.role}
                    size="md"
                    className="ring-2 ring-blue-500/20"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {mentor.name}
                    </h4>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <Icon className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {mentor.domain || 'General'}
                      </span>
                    </div>
                  </div>
                  <Badge variant="blue">
                    {assigned.length} Mentee{assigned.length === 1 ? '' : 's'}
                  </Badge>
                </div>

                <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider block mb-2">
                  Assigned Mentees ({assigned.length})
                </span>
                {assigned.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-slate-500 italic">
                    No active 1:1 mentees linked yet.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {assigned.map((m) => (
                      <div
                        key={m.id}
                        className="p-2 bg-slate-50 dark:bg-[#0b0f17] rounded-lg border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <ProfileAvatar name={m.name} size="xs" />
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {m.name}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 truncate max-w-[140px]">
                          {m.email}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
