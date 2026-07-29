import React from 'react';
import { NavLink } from 'react-router-dom';
import { FiChevronDown, FiX } from 'react-icons/fi';
import { roleOptions } from './SidebarConfig';

const Logo = () => (
  <div className="flex items-center gap-3">
    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white shadow-[0_10px_22px_rgba(85,56,238,0.26)]">
      <span className="h-3.5 w-3.5 rounded-full border-2 border-accent" />
    </div>
    <div className="min-w-0">
      <span className="block text-sm font-extrabold text-ink">EDUPRO</span>
      <span className="block text-[11px] font-bold text-soft-muted">Academic service</span>
    </div>
  </div>
);

export const Sidebar = ({ open, onClose, role, roleConfig, onRoleChange }) => (
  <>
    <div
      className={`fixed inset-0 z-40 bg-[#101026]/40 transition lg:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      onClick={onClose}
    />

    <aside
      className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-sidebar transition-transform duration-300 lg:translate-x-0 ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex h-[72px] items-center justify-between px-5">
        <Logo />
        <button
          type="button"
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-soft-muted hover:bg-surface-soft hover:text-ink lg:hidden"
          aria-label="Fermer le menu"
        >
          <FiX className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pb-3">
        <label className="mb-1.5 block text-[11px] font-extrabold uppercase text-soft-muted" htmlFor="role-select">
          Espace
        </label>
        <div className="relative">
          <select
            id="role-select"
            value={role}
            onChange={(event) => onRoleChange(event.target.value)}
            className="h-10 w-full appearance-none rounded-lg border border-border bg-surface px-3 pr-9 text-sm font-extrabold text-ink outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15"
          >
            {roleOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <FiChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-soft-muted" />
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {roleConfig.nav.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            onClick={onClose}
            className={({ isActive }) =>
              `flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-extrabold transition ${
                isActive
                  ? 'bg-primary/10 text-primary shadow-[inset_3px_0_0_var(--primary)]'
                  : 'text-muted hover:bg-surface-soft hover:text-ink'
              }`
            }
          >
            <item.icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-4 pb-5">
        <div className="rounded-lg border border-primary/15 bg-primary/[0.08] p-3">
          <p className="truncate text-xs font-extrabold text-ink">{roleConfig.label}</p>
          <p className="mt-1 truncate text-[11px] font-semibold text-soft-muted">Routes académiques actives</p>
        </div>
      </div>
    </aside>
  </>
);
