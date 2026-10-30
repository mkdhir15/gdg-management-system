import { useState } from 'react';
import { getSectionData } from '../../data';

export const PersonalSpace = ({ items: initialItems, role = 'mentee' }) => {
  // In-memory items list (resets on reload)
  const [items, setItems] = useState(() => initialItems || getSectionData('personal-space'));

  // Access selection state (UI-only presentation)
  const [accessMode, setAccessMode] = useState('current-login'); // 'current-login' | 'separate-password'

  // View expanded state
  const [expandedItemId, setExpandedItemId] = useState(null);

  // Inline edit state: null or { id, title, description, status }
  const [editingItemId, setEditingItemId] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', status: 'In progress' });
  const [editError, setEditError] = useState('');

  // Inline add state
  const [isAdding, setIsAdding] = useState(false);
  const [addForm, setAddForm] = useState({ title: '', description: '', status: 'Draft' });
  const [addError, setAddError] = useState('');

  // Delete confirmation state: null or itemId
  const [deletingItemId, setDeletingItemId] = useState(null);

  // Handle Edit Start
  const startEdit = (item) => {
    setEditingItemId(item.id);
    setEditForm({
      title: item.title,
      description: item.description,
      status: item.status,
    });
    setEditError('');
    setDeletingItemId(null);
  };

  // Handle Edit Save
  const saveEdit = (id) => {
    if (!editForm.title.trim()) {
      setEditError('Title is required.');
      return;
    }
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    setItems((prev) =>
      prev.map((it) =>
        it.id === id
          ? {
              ...it,
              title: editForm.title.trim().slice(0, 80),
              description: editForm.description.trim().slice(0, 300),
              status: editForm.status,
              lastEdited: today,
            }
          : it
      )
    );
    setEditingItemId(null);
    setEditError('');
  };

  // Handle Add Save
  const saveNewItem = () => {
    if (!addForm.title.trim()) {
      setAddError('Title is required.');
      return;
    }
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const newItem = {
      id: `ps-${Date.now()}`,
      title: addForm.title.trim().slice(0, 80),
      description: addForm.description.trim().slice(0, 300),
      status: addForm.status,
      lastEdited: today,
    };
    setItems((prev) => [newItem, ...prev]);
    setIsAdding(false);
    setAddForm({ title: '', description: '', status: 'Draft' });
    setAddError('');
  };

  // Handle Delete Confirmation
  const confirmDelete = (id) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
    setDeletingItemId(null);
    if (expandedItemId === id) setExpandedItemId(null);
    if (editingItemId === id) setEditingItemId(null);
  };

  // Status Chip Colors
  const renderStatusChip = (status) => {
    let colorClass = 'bg-zinc-700/60 text-zinc-300 border-zinc-600/50';
    let dotClass = 'bg-zinc-400';

    if (status === 'Done') {
      colorClass = 'bg-emerald-950/50 text-emerald-300 border-emerald-800/60';
      dotClass = 'bg-emerald-400';
    } else if (status === 'In progress') {
      colorClass = 'bg-blue-950/50 text-blue-300 border-blue-800/60';
      dotClass = 'bg-blue-400';
    } else if (status === 'Draft') {
      colorClass = 'bg-amber-950/50 text-amber-300 border-amber-800/60';
      dotClass = 'bg-amber-400';
    }

    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border ${colorClass}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
        <span>{status}</span>
      </span>
    );
  };

  return (
    <div className="w-full space-y-6 text-white font-sans text-left pb-16">
      {/* 1. Page Header */}
      <header className="gdgp-rise" style={{ '--i': 0 }}>
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
          Your personal space
        </h2>
        <p className="text-sm text-white/60 mt-1 leading-relaxed max-w-xl">
          Your own work, kept separate from tasks assigned by your mentor.
        </p>
      </header>

      {/* 2. Access Panel (Proper accessible radio group, UI-only presentation) */}
      <section
        className="gdgp-rise p-4 sm:p-5 rounded-2xl bg-black/40 border border-white/10 backdrop-blur-md space-y-3"
        style={{ '--i': 1 }}
        aria-labelledby="access-panel-title"
      >
        <div className="flex items-center justify-between">
          <h3 id="access-panel-title" className="text-xs font-mono uppercase tracking-wider text-white/50">
            Access Configuration
          </h3>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-white/50 border border-white/10">
            Preferences
          </span>
        </div>

        <div
          role="radiogroup"
          aria-labelledby="access-panel-title"
          className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1"
        >
          {/* Option 1: Current Login */}
          <div
            role="radio"
            aria-checked={accessMode === 'current-login'}
            tabIndex={0}
            onClick={() => setAccessMode('current-login')}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                setAccessMode('current-login');
              }
            }}
            className={`p-3.5 rounded-xl border transition-all cursor-pointer select-none flex flex-col justify-between ${
              accessMode === 'current-login'
                ? 'bg-white/10 border-white/30 text-white shadow-xs'
                : 'bg-white/5 border-white/5 text-white/60 hover:bg-white/8 hover:text-white/80'
            }`}
          >
            <div className="flex items-start gap-3">
              <span
                className={`w-4 h-4 rounded-full mt-0.5 border flex items-center justify-center shrink-0 transition-colors ${
                  accessMode === 'current-login' ? 'border-white bg-white' : 'border-white/30 bg-transparent'
                }`}
              >
                {accessMode === 'current-login' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-black" />
                )}
              </span>
              <div>
                <p className="text-xs sm:text-sm font-medium text-white">Use my current login</p>
                <p className="text-[11px] text-white/50 mt-1 leading-relaxed">
                  Open your personal space with the same email and password you use for the portal.
                </p>
              </div>
            </div>
          </div>

          {/* Option 2: Separate Password */}
          <div
            role="radio"
            aria-checked={accessMode === 'separate-password'}
            tabIndex={0}
            onClick={() => setAccessMode('separate-password')}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                setAccessMode('separate-password');
              }
            }}
            className={`p-3.5 rounded-xl border transition-all cursor-pointer select-none flex flex-col justify-between ${
              accessMode === 'separate-password'
                ? 'bg-white/10 border-white/30 text-white shadow-xs'
                : 'bg-white/5 border-white/5 text-white/60 hover:bg-white/8 hover:text-white/80'
            }`}
          >
            <div className="flex items-start gap-3">
              <span
                className={`w-4 h-4 rounded-full mt-0.5 border flex items-center justify-center shrink-0 transition-colors ${
                  accessMode === 'separate-password' ? 'border-white bg-white' : 'border-white/30 bg-transparent'
                }`}
              >
                {accessMode === 'separate-password' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-black" />
                )}
              </span>
              <div>
                <p className="text-xs sm:text-sm font-medium text-white">Use a separate password</p>
                <p className="text-[11px] text-white/50 mt-1 leading-relaxed">
                  Choose a different password just for your personal space.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Your Work Section */}
      <section className="gdgp-rise space-y-4" style={{ '--i': 2 }}>
        <div className="flex items-center justify-between pb-1">
          <div>
            <h3 className="text-lg font-semibold text-white tracking-tight">Your work</h3>
            <p className="text-xs text-white/50">Independent learning projects and private drafts.</p>
          </div>
          {!isAdding && (
            <button
              type="button"
              onClick={() => {
                setIsAdding(true);
                setEditingItemId(null);
                setDeletingItemId(null);
                setAddError('');
              }}
              className="px-4 py-1.5 rounded-full bg-white text-black hover:bg-white/90 text-xs font-semibold transition-all shadow-xs cursor-pointer active:scale-95"
            >
              Add item
            </button>
          )}
        </div>

        {/* Inline Add Item Form */}
        {isAdding && (
          <div className="p-4 sm:p-5 rounded-2xl bg-[#141517] border border-white/15 space-y-3.5 transition-all">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <span className="text-xs font-mono uppercase tracking-wider text-white/70">New Item</span>
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setAddError('');
                }}
                className="text-xs text-white/40 hover:text-white transition-colors"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono text-white/60 mb-1">
                  Title <span className="text-rose-400">*</span> (max 80 chars)
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={addForm.title}
                  onChange={(e) => {
                    setAddForm({ ...addForm, title: e.target.value });
                    if (e.target.value.trim()) setAddError('');
                  }}
                  placeholder="e.g. Portfolio Redesign"
                  className="w-full h-9 px-3 rounded-lg bg-black/60 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/30"
                />
                {addError && <p className="text-[11px] text-rose-400 mt-1">{addError}</p>}
              </div>

              <div>
                <label className="block text-[11px] font-mono text-white/60 mb-1">
                  Description (max 300 chars)
                </label>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={addForm.description}
                  onChange={(e) => setAddForm({ ...addForm, description: e.target.value })}
                  placeholder="Brief note or description about this item..."
                  className="w-full p-2.5 rounded-lg bg-black/60 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/30 resize-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-mono text-white/60 mb-1">Status</label>
                  <select
                    value={addForm.status}
                    onChange={(e) => setAddForm({ ...addForm, status: e.target.value })}
                    className="h-8 px-2.5 rounded-lg bg-black/60 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                  >
                    <option value="Draft">Draft</option>
                    <option value="In progress">In progress</option>
                    <option value="Done">Done</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 self-end">
                  <button
                    type="button"
                    onClick={() => setIsAdding(false)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-white/60 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={saveNewItem}
                    className="px-4 py-1.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-white/90 transition-all shadow-xs"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {items.length === 0 && !isAdding && (
          <div className="py-12 px-4 rounded-2xl bg-white/5 border border-dashed border-white/10 text-center space-y-3">
            <p className="text-sm text-white/60">Nothing here yet. Add your first item.</p>
            <button
              type="button"
              onClick={() => setIsAdding(true)}
              className="px-4 py-1.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-white/90 transition-all shadow-xs"
            >
              Add item
            </button>
          </div>
        )}

        {/* Items List */}
        <div className="space-y-3">
          {items.map((item) => {
            const isEditing = editingItemId === item.id;
            const isExpanded = expandedItemId === item.id;
            const isDeleting = deletingItemId === item.id;

            return (
              <div
                key={item.id}
                className="p-4 sm:p-5 rounded-2xl bg-[#121316]/90 border border-white/10 backdrop-blur-md transition-all space-y-3"
              >
                {/* INLINE EDIT MODE */}
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-mono uppercase tracking-wider text-white/60">Edit Item</span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItemId(null);
                          setEditError('');
                        }}
                        className="text-xs text-white/40 hover:text-white transition-colors"
                      >
                        Cancel
                      </button>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-white/60 mb-1">
                        Title <span className="text-rose-400">*</span> (max 80 chars)
                      </label>
                      <input
                        type="text"
                        maxLength={80}
                        value={editForm.title}
                        onChange={(e) => {
                          setEditForm({ ...editForm, title: e.target.value });
                          if (e.target.value.trim()) setEditError('');
                        }}
                        className="w-full h-9 px-3 rounded-lg bg-black/60 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                      />
                      {editError && <p className="text-[11px] text-rose-400 mt-1">{editError}</p>}
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-white/60 mb-1">
                        Description (max 300 chars)
                      </label>
                      <textarea
                        rows={2}
                        maxLength={300}
                        value={editForm.description}
                        onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                        className="w-full p-2.5 rounded-lg bg-black/60 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30 resize-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div>
                        <label className="block text-[11px] font-mono text-white/60 mb-1">Status</label>
                        <select
                          value={editForm.status}
                          onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                          className="h-8 px-2.5 rounded-lg bg-black/60 border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                        >
                          <option value="Draft">Draft</option>
                          <option value="In progress">In progress</option>
                          <option value="Done">Done</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-2 self-end">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItemId(null);
                            setEditError('');
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium text-white/60 hover:text-white transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => saveEdit(item.id)}
                          className="px-4 py-1.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-white/90 transition-all shadow-xs"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* NORMAL CARD VIEW */
                  <>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm sm:text-base font-semibold text-white tracking-tight truncate">
                            {item.title}
                          </h4>
                          {renderStatusChip(item.status)}
                        </div>
                        <p className="text-xs text-white/60 mt-1 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="text-[11px] font-mono text-white/40 shrink-0 self-start sm:self-center">
                        Edited {item.lastEdited}
                      </div>
                    </div>

                    {/* EXPANDED VIEW DETAILS */}
                    {isExpanded && (
                      <div className="pt-3 border-t border-white/10 text-xs text-white/80 space-y-2 bg-black/20 p-3 rounded-xl mt-2 animate-in fade-in duration-150">
                        <p className="font-mono text-[10px] uppercase text-white/40">Full Details</p>
                        <p className="leading-relaxed whitespace-pre-wrap">{item.description}</p>
                        <div className="flex items-center justify-between text-[11px] font-mono text-white/50 pt-1">
                          <span>Identifier: {item.id}</span>
                          <span>Last updated: {item.lastEdited}</span>
                        </div>
                      </div>
                    )}

                    {/* INLINE DELETE CONFIRMATION */}
                    {isDeleting ? (
                      <div className="pt-3 border-t border-rose-500/20 flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-rose-950/20">
                        <span className="text-xs font-medium text-rose-300">
                          Delete this item?
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setDeletingItemId(null)}
                            className="px-3 py-1 rounded-lg text-xs font-medium text-white/70 hover:text-white transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => confirmDelete(item.id)}
                            className="px-3.5 py-1 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-all shadow-xs cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* ITEM ACTIONS: View, Edit, Delete */
                      <div className="pt-2.5 border-t border-white/5 flex items-center justify-between gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => setExpandedItemId(isExpanded ? null : item.id)}
                          className="text-white/60 hover:text-white transition-colors cursor-pointer"
                        >
                          {isExpanded ? 'Collapse' : 'View'}
                        </button>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            className="text-white/60 hover:text-white transition-colors cursor-pointer"
                          >
                            Edit
                          </button>
                          <span className="text-white/20">·</span>
                          <button
                            type="button"
                            onClick={() => setDeletingItemId(item.id)}
                            className="text-rose-400/80 hover:text-rose-300 transition-colors cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
          {items.length === 0 && !isAdding && (
            <div className="p-8 rounded-2xl bg-[#141517] border border-white/10 text-center text-white/50 text-sm">
              Nothing here yet.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
