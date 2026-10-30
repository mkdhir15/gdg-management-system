import { Modal } from './Modal';
import { Button } from './Button';
import { AlertTriangle, Trash2 } from 'lucide-react';

/**
 * Reusable Confirmation Dialog for Deletions
 * Displays the item title, explains consequences, and allows safe cancellation.
 */
export const ConfirmDeleteModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Deletion',
  itemTitle = '',
  itemType = 'item',
  isDeleting = false,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={isDeleting ? () => {} : onClose}
      title={title}
      subtitle={`Are you sure you want to remove this ${itemType}?`}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        {/* Warning Badge & Message */}
        <div className="p-3.5 rounded-xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/40 flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div className="text-xs text-rose-950 dark:text-rose-200 space-y-1">
            <p className="font-semibold text-rose-900 dark:text-rose-100 leading-snug">
              Permanent Deletion Notice
            </p>
            <p className="leading-relaxed text-slate-700 dark:text-slate-300">
              Deleting{' '}
              <strong className="text-slate-900 dark:text-white font-semibold">
                "{itemTitle}"
              </strong>{' '}
              will remove it from the portal for all students, mentors, and chapter leads.
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          This operation cannot be undone. Please confirm you wish to proceed.
        </p>

        {/* Modal Actions */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={onConfirm}
            isLoading={isDeleting}
            disabled={isDeleting}
            icon={Trash2}
          >
            {isDeleting ? `Deleting ${itemType}...` : `Delete ${itemType}`}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
