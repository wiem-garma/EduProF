import React from 'react';

export const Input = ({ label, id, className = '', icon: Icon, error, as = 'input', children, ...props }) => {
  const Control = as;
  const controlClassName = `w-full rounded-lg border bg-surface px-4 py-2.5 text-sm font-semibold text-ink outline-none transition placeholder:text-soft-muted focus:border-primary focus:ring-4 focus:ring-primary/15 ${Icon ? 'pl-10' : ''} ${error ? 'border-danger bg-danger/10 text-danger focus:border-danger focus:ring-danger/15' : 'border-border'} ${as === 'textarea' ? 'min-h-24 resize-y' : ''} ${className}`;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id || props.name} className="text-xs font-extrabold uppercase text-soft-muted">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-soft-muted" />}
        {as === 'input' ? (
          <Control id={id || props.name} className={controlClassName} {...props} />
        ) : (
          <Control id={id || props.name} className={controlClassName} {...props}>
            {children}
          </Control>
        )}
      </div>
      {error && <p className="text-xs font-bold text-danger">{error}</p>}
    </div>
  );
};
