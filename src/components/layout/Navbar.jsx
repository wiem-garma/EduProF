import React from 'react';
import { FiMenu, FiServer, FiUser } from 'react-icons/fi';

export const Navbar = ({ onMenuToggle, roleConfig }) => (
  <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur md:px-7">
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onMenuToggle}
        className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-surface-soft lg:hidden"
        aria-label="Ouvrir le menu"
      >
        <FiMenu className="h-5 w-5" />
      </button>
    </div>

    <div className="flex items-center gap-2">
      <div className="flex h-10 items-center gap-2 rounded-lg bg-primary/10 px-3 text-xs font-extrabold text-primary">
        <FiUser className="h-4 w-4" />
        <span>{roleConfig.shortLabel}</span>
      </div>
    </div>
  </header>
);
