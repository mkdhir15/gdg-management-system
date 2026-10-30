import React from 'react';

/**
 * Standard Button Component
 * Supports pill and rounded-lg options with strict GDG semantic accents.
 */
export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  pill = false,
  isLoading = false,
  disabled = false,
  icon: Icon = null,
  iconPosition = 'left',
  className = '',
  type = 'button',
  onClick,
  ...props
}) => {
  const baseClasses =
    'inline-flex items-center justify-center font-medium transition-all duration-150 select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2';

  const shapeClasses = pill ? 'rounded-full' : 'rounded-lg';

  const sizeClasses = {
    xs: 'text-[11px] px-2.5 py-1 gap-1',
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2 gap-2',
    lg: 'text-base px-5 py-2.5 gap-2.5',
  };

  const variantClasses = {
    primary:
      'bg-[#1A73E8] hover:bg-[#1557B0] text-white shadow-xs focus-visible:outline-[#1A73E8] active:translate-y-[0.5px]',
    secondary:
      'bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-800 dark:text-zinc-200 border border-slate-200/80 dark:border-zinc-700 focus-visible:outline-slate-500',
    outline:
      'bg-white dark:bg-transparent hover:bg-slate-50 dark:hover:bg-zinc-850 text-slate-700 dark:text-zinc-300 border border-slate-300 dark:border-zinc-700 focus-visible:outline-[#1A73E8]',
    ghost:
      'bg-transparent hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 focus-visible:outline-slate-400',
    danger:
      'bg-[#EA4335] hover:bg-[#D93025] text-white shadow-xs focus-visible:outline-[#EA4335]',
    success:
      'bg-[#0F9D58] hover:bg-[#0D8A4D] text-white shadow-xs focus-visible:outline-[#0F9D58]',
    warning:
      'bg-[#F4B400] hover:bg-[#E0A300] text-slate-900 shadow-xs focus-visible:outline-[#F4B400]',
  };

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      onClick={onClick}
      className={`${baseClasses} ${shapeClasses} ${sizeClasses[size] || sizeClasses.md} ${
        variantClasses[variant] || variantClasses.primary
      } ${className}`}
      {...props}
    >
      {isLoading ? (
        <svg
          className="animate-spin h-4 w-4 text-current"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v8H4z"
          />
        </svg>
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon className="w-4 h-4 shrink-0" />}
          {children}
          {Icon && iconPosition === 'right' && <Icon className="w-4 h-4 shrink-0" />}
        </>
      )}
    </button>
  );
};
