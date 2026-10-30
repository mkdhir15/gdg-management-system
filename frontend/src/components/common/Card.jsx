import React from 'react';

export const Card = ({
  children,
  className = '',
  interactive = false,
  onClick,
  ...props
}) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white dark:bg-[#121517] rounded-xl border border-slate-200 dark:border-zinc-800/80 shadow-xs transition-colors ${
        interactive
          ? 'cursor-pointer hover:border-slate-300 dark:hover:border-zinc-700 hover:shadow-md transition-all duration-150'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({
  children,
  title,
  subtitle,
  action,
  className = '',
}) => {
  return (
    <div
      className={`px-5 py-4 border-b border-slate-100 dark:border-zinc-800/80 flex items-center justify-between gap-4 ${className}`}
    >
      {title ? (
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-zinc-100 tracking-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      ) : (
        children
      )}
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};

export const CardBody = ({ children, className = '' }) => {
  return <div className={`p-5 ${className}`}>{children}</div>;
};

export const CardFooter = ({ children, className = '' }) => {
  return (
    <div
      className={`px-5 py-3.5 bg-slate-50/60 dark:bg-[#181C1F] border-t border-slate-100 dark:border-zinc-800/80 rounded-b-xl flex items-center justify-between ${className}`}
    >
      {children}
    </div>
  );
};
