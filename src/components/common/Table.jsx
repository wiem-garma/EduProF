import React from 'react';
import { FiEdit2, FiMoreHorizontal, FiTrash2 } from 'react-icons/fi';
import { Badge } from './Badge';
import {
  formatClass,
  formatDate,
  formatSubject,
  formatUser,
  getId,
  initials,
  shortId,
  statusLabel,
} from '../../utils/formatters';

const badgeVariantByValue = {
  active: 'success',
  inactive: 'neutral',
  present: 'success',
  absent: 'danger',
  late: 'warning',
  quiz: 'primary',
  exam: 'danger',
  td: 'warning',
  controle: 'info',
  others: 'neutral',
};

const getValue = (row, key) => row?.[key];

const renderDefaultCell = (row, column) => {
  const value = getValue(row, column.key);

  if (column.type === 'user') {
    return (
      <div className="flex min-w-[180px] items-center gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-extrabold text-white shadow-[0_8px_18px_rgba(85,56,238,0.18)]">
          {initials(value)}
        </div>
        <div className="min-w-0">
          <p className="truncate font-extrabold text-ink">{formatUser(value)}</p>
          <p className="truncate text-xs font-semibold text-soft-muted">
            {typeof value === 'object' && value?.email ? value.email : shortId(value)}
          </p>
        </div>
      </div>
    );
  }

  if (column.type === 'class') return <span className="font-bold text-ink">{formatClass(value)}</span>;
  if (column.type === 'subject') return <span className="font-bold text-ink">{formatSubject(value)}</span>;
  if (column.type === 'date') return <span>{formatDate(value)}</span>;

  if (column.type === 'number') {
    return <span className="font-extrabold text-ink">{value ?? '-'}</span>;
  }

  if (column.type === 'grade') {
    const grade = Number(value);
    const variant = grade >= 14 ? 'success' : grade >= 10 ? 'warning' : 'danger';
    return <Badge variant={variant}>{Number.isFinite(grade) ? grade.toFixed(1) : '-'}/20</Badge>;
  }

  if (column.type === 'attendanceStatus' || column.type === 'enrollmentStatus' || column.type === 'examType') {
    return <Badge variant={badgeVariantByValue[value] || 'neutral'}>{statusLabel(value)}</Badge>;
  }

  if (column.type === 'strong') return <span className="font-extrabold text-ink">{value || '-'}</span>;

  if (typeof value === 'object' && value !== null) return shortId(getId(value));
  return value || '-';
};

export const Table = ({
  columns,
  data,
  actions,
  selectedRows = [],
  onSelectRow,
  onSelectAll,
  getRowId = (row) => row._id || row.id,
  emptyLabel = 'Aucune donnée',
}) => {
  const normalizedColumns = columns.map((column) =>
    typeof column === 'string' ? { key: column, label: column } : column
  );
  const allSelected = data.length > 0 && data.every((row) => selectedRows.includes(getRowId(row)));

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-[0_18px_40px_rgba(40,40,90,0.08)]">
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="bg-surface-soft text-[11px] font-extrabold uppercase text-soft-muted">
            <tr>
              {onSelectRow && (
                <th className="w-12 px-4 py-3">
                  <input
                    aria-label="Sélectionner toutes les lignes"
                    type="checkbox"
                    checked={allSelected}
                    onChange={(event) => onSelectAll?.(event.target.checked)}
                    className="h-4 w-4 rounded border-border accent-primary"
                  />
                </th>
              )}
              {normalizedColumns.map((column) => (
                <th key={column.key} className="px-4 py-3">
                  {column.label}
                </th>
              ))}
              {actions && <th className="w-24 px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.map((row) => {
              const rowId = getRowId(row);
              const isSelected = selectedRows.includes(rowId);

              return (
                <tr key={rowId} className={`transition hover:bg-surface-soft/70 ${isSelected ? 'bg-primary/10' : ''}`}>
                  {onSelectRow && (
                    <td className="px-4 py-3">
                      <input
                        aria-label="Sélectionner la ligne"
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onSelectRow(rowId)}
                        className="h-4 w-4 rounded border-border accent-primary"
                      />
                    </td>
                  )}
                  {normalizedColumns.map((column) => (
                    <td key={column.key} className="px-4 py-3 font-semibold text-muted">
                      {column.render ? column.render(row) : renderDefaultCell(row, column)}
                    </td>
                  ))}
                  {actions && (
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        {actions.edit && (
                          <button
                            type="button"
                            title="Modifier"
                            onClick={() => actions.edit(row)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-soft-muted hover:bg-primary/15 hover:text-primary"
                          >
                            <FiEdit2 className="h-4 w-4" />
                          </button>
                        )}
                        {actions.delete && (
                          <button
                            type="button"
                            title="Supprimer"
                            onClick={() => actions.delete(row)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-soft-muted hover:bg-danger/15 hover:text-danger"
                          >
                            <FiTrash2 className="h-4 w-4" />
                          </button>
                        )}
                        {!actions.edit && !actions.delete && (
                          <button
                            type="button"
                            title="Plus"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-soft-muted hover:bg-surface-soft hover:text-primary"
                          >
                            <FiMoreHorizontal className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
            {data.length === 0 && (
              <tr>
                <td colSpan={normalizedColumns.length + (actions ? 1 : 0) + (onSelectRow ? 1 : 0)} className="px-4 py-12 text-center text-sm font-bold text-soft-muted">
                  {emptyLabel}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
