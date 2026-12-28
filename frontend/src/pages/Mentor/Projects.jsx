import React, { useState, useEffect } from 'react';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { ProjectCard } from '../../components/projects/ProjectCard';
import { Card } from '../../components/common/Card';
import { useAuth } from '../../context/AuthContext';
import { projectService } from '../../services/api';

export const MentorProjects = () => {
  const { currentUser } = useAuth();
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const data = await projectService.getProjects();
      if (active) setProjects(data);
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <DashboardHeader
        title={`Supervised Projects${currentUser?.domain ? ` (${currentUser.domain})` : ''}`}
        subtitle={`Campus projects under active architectural guidance by ${currentUser?.name || 'Mentor'}.`}
      />
      {projects.length === 0 ? (
        <Card className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
          No projects assigned yet.
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      )}
    </div>
  );
};
