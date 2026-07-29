import React from 'react';

const variants = {
  neutral: 'bg-surface-soft text-muted',
  primary: 'bg-primary/10 text-primary',
  success: 'bg-success/10 text-emerald-700',
  warning: 'bg-warning/[0.12] text-amber-700',
  danger: 'bg-danger/10 text-red-700',
  info: 'bg-sky-500/10 text-sky-700',
  teal: 'bg-accent/[0.12] text-teal-700',
  dark: 'bg-[#14142b] text-white',
};

export const Badge = ({ children, variant = 'neutral', className = '' }) => (
  <span className={`chip ${variants[variant] || variants.neutral} ${className}`}>
    {children}
  </span>
);
