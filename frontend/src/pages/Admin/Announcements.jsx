import { useState, useEffect } from 'react';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { AnnouncementCard } from '../../components/announcements/AnnouncementCard';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { CreateAnnouncementModal } from '../../components/announcements/CreateAnnouncementModal';
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal';
import { announcementService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Megaphone, Plus, Search } from 'lucide-react';

export const AdminAnnouncements = () => {
  const { role } = useAuth();
  const { toast } = useToast();

  const [announcements, setAnnouncements] = useState([]);
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [search, setSearch] = useState('');

  // Modals & management state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [announcementToEdit, setAnnouncementToEdit] = useState(null);
  const [announcementToDelete, setAnnouncementToDelete] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const data = await announcementService.getAnnouncements();
      if (active) {
        setAnnouncements(data);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleOpenCreate = () => {
    setAnnouncementToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (announcement) => {
    setAnnouncementToEdit(announcement);
    setIsModalOpen(true);
  };

  const handleAnnouncementSaved = (savedAnnouncement) => {
    setAnnouncements((prev) => {
      const index = prev.findIndex((a) => a.id === savedAnnouncement.id);
      if (index >= 0) {
        const updated = [...prev];
        updated[index] = savedAnnouncement;
        return updated;
      }
      return [savedAnnouncement, ...prev];
    });
  };

  const handleOpenDelete = (announcement) => {
    setAnnouncementToDelete(announcement);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!announcementToDelete) return;
    setIsDeleting(true);
    try {
      const res = await announcementService.deleteAnnouncement(announcementToDelete.id, role);
      if (res.success) {
        setAnnouncements((prev) => prev.filter((a) => a.id !== announcementToDelete.id));
        toast.success(`Announcement "${announcementToDelete.title}" removed from chapter notice board.`);
        setIsDeleteModalOpen(false);
        setAnnouncementToDelete(null);
      } else {
        toast.error(res.error || 'Failed to delete announcement. Notice preserved.');
      }
    } catch (err) {
      toast.error(err.message || 'Error occurred while attempting to delete announcement.');
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredAnnouncements = announcements.filter((a) => {
    if (filterCategory !== 'ALL' && a.category !== filterCategory) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        a.title?.toLowerCase().includes(q) ||
        (a.content && a.content.toLowerCase().includes(q)) ||
        (a.author && a.author.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Official Broadcasts & Notices"
        subtitle="Broadcast critical updates, deadlines, and vouchers across GDG MMDU members."
        actions={
          <Button size="sm" icon={Plus} onClick={handleOpenCreate}>
            Publish Notice
          </Button>
        }
      />

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#111827] p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 transition-colors">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search notices, keywords, author..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-slate-800 dark:text-slate-100 bg-white dark:bg-[#0b0f17]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {['ALL', 'Academic / Mentoring', 'Event / Study Jam', 'Competition', 'General Notice'].map(
            (cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  filterCategory === cat
                    ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {cat === 'ALL' ? 'All Broadcasts' : cat}
              </button>
            )
          )}
        </div>
      </div>

      {/* Announcements List or Empty State */}
      {filteredAnnouncements.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No notices found"
          description={
            search || filterCategory !== 'ALL'
              ? 'No announcements match your search or filter settings.'
              : 'No broadcast announcements published yet.'
          }
          action={
            <Button size="sm" icon={Plus} onClick={handleOpenCreate}>
              Broadcast First Notice
            </Button>
          }
        />
      ) : (
        <div className="space-y-4 max-w-4xl">
          {filteredAnnouncements.map((ann) => (
            <AnnouncementCard
              key={ann.id}
              announcement={ann}
              canManage={true}
              onEdit={handleOpenEdit}
              onDelete={handleOpenDelete}
            />
          ))}
        </div>
      )}

      {/* Create / Edit Announcement Modal */}
      <CreateAnnouncementModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        announcementToEdit={announcementToEdit}
        onAnnouncementSaved={handleAnnouncementSaved}
      />

      {/* Confirmation Dialog for Deletion */}
      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          if (!isDeleting) {
            setIsDeleteModalOpen(false);
            setAnnouncementToDelete(null);
          }
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Broadcast Notice"
        itemTitle={announcementToDelete?.title || 'Selected Announcement'}
        itemType="announcement"
        isDeleting={isDeleting}
      />
    </div>
  );
};
