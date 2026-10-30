import React from 'react';

/**
 * Shared SectionPage pattern:
 * - Title
 * - One-line description
 * - Action slot / filter slot (optional)
 * - Content when data exists, or honest empty state ("Nothing here yet.")
 */
export const SectionPage = ({
  title,
  description,
  badge,
  actions,
  isEmpty = false,
  emptyMessage = 'Nothing here yet.',
  children,
}) => {
  return (
    <div className="space-y-6 w-full max-w-5xl">
      {/* Header */}
      <header className="gdgp-rise space-y-1.5" style={{ '--i': 0 }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {title}
            </h2>
            {badge && (
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-white/10 text-white/80 border border-white/15">
                {badge}
              </span>
            )}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
        {description && (
          <p className="text-xs sm:text-sm text-white/60 max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </header>

      {/* Main Content or Empty State */}
      <section className="gdgp-rise" style={{ '--i': 1 }}>
        {isEmpty ? (
          <div className="p-8 sm:p-12 rounded-2xl bg-[#141517] border border-white/10 text-center space-y-2">
            <p className="text-sm text-white/60 font-medium">{emptyMessage}</p>
          </div>
        ) : (
          children
        )}
      </section>
    </div>
  );
};
