import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral' | 'indigo' | 'amber' | 'blue' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'md',
  className = '',
}) => {
  const variantStyles = {
    primary: 'bg-indigo-100 text-indigo-700 border-indigo-200/80',
    success: 'bg-green-100 text-green-700 border-green-200/80',
    warning: 'bg-amber-100 text-amber-700 border-amber-200/80',
    danger: 'bg-rose-100 text-rose-700 border-rose-200/80',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    indigo: 'bg-indigo-600 text-white border-indigo-600',
    amber: 'bg-amber-500 text-white border-amber-500',
    blue: 'bg-blue-100 text-blue-700 border-blue-200/80',
    dark: 'bg-slate-900 text-white border-slate-900',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider',
    md: 'px-2.5 py-0.5 text-xs font-semibold',
    lg: 'px-3 py-1 text-xs font-bold uppercase tracking-wider',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded border tracking-wide whitespace-nowrap ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {children}
    </span>
  );
};

