import React from 'react';

export const Table = ({
  columns = [],
  data = [],
  renderRow,
  emptyMessage = 'No records found.',
  className = '',
}) => {
  return (
    <div className={`w-full overflow-hidden rounded-xl border border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#121517] ${className}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-zinc-800/80 bg-slate-50/75 dark:bg-[#181C1F]">
              {columns.map((col, idx) => (
                <th
                  key={col.key || idx}
                  className={`px-4 py-3 font-semibold uppercase tracking-wider text-[11px] text-slate-500 dark:text-zinc-400 ${
                    col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                  } ${col.className || ''}`}
                >
                  {col.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60">
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-8 text-center text-slate-400 dark:text-zinc-500 font-medium"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((item, index) =>
                renderRow ? (
                  renderRow(item, index)
                ) : (
                  <tr
                    key={item.id || index}
                    className="hover:bg-slate-50/50 dark:hover:bg-zinc-850/50 transition-colors"
                  >
                    {columns.map((col, colIdx) => (
                      <td
                        key={col.key || colIdx}
                        className={`px-4 py-3 text-slate-800 dark:text-zinc-200 ${
                          col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                        }`}
                      >
                        {col.render ? col.render(item[col.key], item, index) : item[col.key]}
                      </td>
                    ))}
                  </tr>
                )
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
