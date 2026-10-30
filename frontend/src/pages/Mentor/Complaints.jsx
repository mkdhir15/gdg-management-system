import React, { useState, useEffect } from 'react';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { ComplaintCard } from '../../components/complaints/ComplaintCard';
import { NewComplaintModal } from '../../components/complaints/NewComplaintModal';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { useAuth } from '../../context/AuthContext';
import { complaintService } from '../../services/api';
import { Plus, AlertCircle } from 'lucide-react';

export const MentorComplaints = () => {
  const { currentUser } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await complaintService.getComplaints();
      const filtered = data.filter(
        (c) =>
          c.submittedBy?.toLowerCase() === currentUser?.name?.toLowerCase() ||
          (currentUser?.domain && c.domain?.toLowerCase() === currentUser?.domain?.toLowerCase()) ||
          c.targetRole === 'MENTOR'
      );
      setComplaints(filtered);
      setLoading(false);
    };
    load();
  }, [currentUser?.name, currentUser?.domain]);

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Escalations & Lab Requests"
        subtitle="Submit workstation requirements, software permissions, or student cadence issues."
        actions={
          <Button
            variant="danger"
            size="sm"
            icon={Plus}
            onClick={() => setIsModalOpen(true)}
          >
            File Escalation / Request
          </Button>
        }
      />

      {loading ? (
        <Card className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800">
          Loading escalations...
        </Card>
      ) : complaints.length === 0 ? (
        <Card className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
          <div className="flex flex-col items-center justify-center gap-2">
            <AlertCircle className="w-8 h-8 text-slate-300 dark:text-slate-600" />
            <p className="font-medium text-slate-700 dark:text-slate-300">No active escalations</p>
            <p className="text-slate-400 dark:text-slate-500">
              No open lab requests or issues logged for your mentoring track. Use the button above to log a new request.
            </p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {complaints.map((c) => (
            <ComplaintCard key={c.id} complaint={c} />
          ))}
        </div>
      )}

      <NewComplaintModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreated={(newC) => setComplaints([newC, ...complaints])}
      />
    </div>
  );
};
