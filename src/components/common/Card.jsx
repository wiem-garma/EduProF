import React from 'react';

export const Card = ({ children, className = '' }) => (
  <div className={`edu-card ${className || 'p-5'}`}>
    {children}
  </div>
);
