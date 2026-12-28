import React, { useState, useEffect } from 'react';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { UserCard } from '../../components/users/UserCard';
import { Card } from '../../components/common/Card';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/api';

export const MentorMentees = () => {
  const { currentUser } = useAuth();
  const [mentees, setMentees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const data = await userService.getMentees();
      if (active) {
        setMentees(data);
        setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <DashboardHeader
        title={`My Mentees (${currentUser?.name || 'Mentor'})`}
        subtitle="Students assigned to you for 1:1 technical guidance."
      />
      {loading ? (
        <Card className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
          Loading assigned mentees...
        </Card>
      ) : mentees.length === 0 ? (
        <Card className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
          No mentees assigned yet.
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {mentees.map((m) => (
            <UserCard key={m.id} user={m} />
          ))}
        </div>
      )}
    </div>
  );
};
