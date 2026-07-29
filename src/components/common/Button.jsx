import React from 'react';

export const Button = ({
  as: Component = 'button',
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  icon: Icon,
  ...props
}) => {
  const base = 'inline-flex items-center justify-center gap-2 rounded-lg font-extrabold transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-primary/15 disabled:opacity-60';
  const variants = {
    primary: 'bg-primary text-white shadow-[0_12px_24px_rgba(85,56,238,0.24)] hover:bg-primary-deep',
    secondary: 'bg-surface-soft text-ink hover:bg-[#e7eaff]',
    outline: 'border border-border bg-surface text-muted hover:border-primary/50 hover:text-primary',
    ghost: 'text-muted hover:bg-surface-soft hover:text-ink',
    danger: 'bg-danger/10 text-danger hover:bg-danger/15',
  };
  const sizes = {
    sm: 'h-8 px-3 text-xs',
    md: 'h-10 px-4 text-sm',
    lg: 'h-12 px-5 text-sm',
  };

  return (
    <Component className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {Icon && <Icon className="h-4 w-4" />}
      {children}
    </Component>
  );
};
