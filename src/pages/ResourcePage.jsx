import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FiPlus, FiRefreshCw, FiSearch } from 'react-icons/fi';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import { ResourceForm } from '../components/common/ResourceForm';
import { Table } from '../components/common/Table';
import { createResource, deleteResource, listResource, updateResource } from '../services/api';
import { resourceConfigs } from '../config/academicResources';
import { normalizeForSearch, shortId } from '../utils/formatters';

const getRowLabel = (row, primaryColumn, fallback) => {
  const value = row?.[primaryColumn];
  if (!value) return fallback;
  if (typeof value === 'object') return value.name || value.title || value.email || shortId(value);
  return value;
};

export const ResourcePage = ({ resourceKey }) => {
  const config = resourceConfigs[resourceKey];
  const Icon = config.icon;
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedRows, setSelectedRows] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [referenceData, setReferenceData] = useState({});
  const formId = `${config.key}-form`;
  const referenceKeys = useMemo(
    () => [...new Set(config.fields.map((field) => field.referenceKey).filter(Boolean))],
    [config.fields]
  );

  const loadRows = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await listResource(config.endpoint);
      setRows(Array.isArray(data) ? data : []);
      setSelectedRows([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [config.endpoint]);

  const loadReferences = useCallback(async () => {
    if (referenceKeys.length === 0) {
      setReferenceData({});
      return;
    }

    const entries = await Promise.allSettled(
      referenceKeys.map(async (key) => [key, await listResource(resourceConfigs[key].endpoint)])
    );

    setReferenceData(
      entries.reduce((data, result) => {
        if (result.status === 'fulfilled') {
          const [key, value] = result.value;
          data[key] = Array.isArray(value) ? value : [];
        }
        return data;
      }, {})
    );
  }, [referenceKeys]);

  useEffect(() => {
    loadRows();
    loadReferences();
  }, [loadRows, loadReferences]);

  const filteredRows = useMemo(() => {
    const query = normalizeForSearch(search);
    if (!query) return rows;

    return rows.filter((row) => normalizeForSearch(JSON.stringify(row)).includes(query));
  }, [rows, search]);

  const openCreateModal = () => {
    setEditingRow(null);
    setModalOpen(true);
  };

  const openEditModal = (row) => {
    setEditingRow(row);
    setModalOpen(true);
  };

  const saveRow = async (payload) => {
    try {
      setError('');
      if (editingRow) {
        await updateResource(config.endpoint, editingRow._id || editingRow.id, payload);
      } else {
        await createResource(config.endpoint, payload);
      }

      setModalOpen(false);
      setEditingRow(null);
      await loadRows();
    } catch (err) {
      setError(err.message);
    }
  };

  const removeRow = async (row) => {
    const label = getRowLabel(row, config.primaryColumn, config.entityLabel);
    if (!window.confirm(`Supprimer ${label} ?`)) return;

    try {
      setError('');
      await deleteResource(config.endpoint, row._id || row.id);
      await loadRows();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleRow = (rowId) => {
    setSelectedRows((current) =>
      current.includes(rowId) ? current.filter((id) => id !== rowId) : [...current, rowId]
    );
  };

  const toggleAll = (checked) => {
    setSelectedRows(checked ? filteredRows.map((row) => row._id || row.id) : []);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold text-soft-muted">
            <span>Académique</span>
            <span>/</span>
            <span className="text-ink">{config.title}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-extrabold text-ink">{config.title}</h1>
                <Badge variant="primary">{rows.length}</Badge>
              </div>
              <p className="mt-1 text-sm font-semibold text-muted">{config.subtitle}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" icon={FiRefreshCw} onClick={loadRows} disabled={loading}>
            Actualiser
          </Button>
          <Button icon={FiPlus} onClick={openCreateModal}>
            {config.newLabel}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="w-full sm:max-w-sm">
          <Input
            icon={FiSearch}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={config.searchPlaceholder}
          />
        </div>
        <div className="text-xs font-bold text-soft-muted">
          {selectedRows.length > 0 ? `${selectedRows.length} sélectionné(s)` : `${filteredRows.length} résultat(s)`}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-warning/25 bg-warning/[0.12] px-4 py-3 text-sm font-bold text-amber-800">
          API indisponible : {error}
        </div>
      )}

      {loading ? (
        <CardSkeleton />
      ) : (
        <Table
          columns={config.columns}
          data={filteredRows}
          selectedRows={selectedRows}
          onSelectRow={toggleRow}
          onSelectAll={toggleAll}
          actions={{ edit: openEditModal, delete: removeRow }}
          emptyLabel={`Aucun(e) ${config.entityLabel}`}
        />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingRow ? `Modifier ${config.entityLabel}` : config.newLabel}
        onConfirm={() => document.getElementById(formId)?.requestSubmit()}
      >
        <ResourceForm
          id={formId}
          fields={config.fields}
          initialData={editingRow}
          referenceData={referenceData}
          onSubmit={saveRow}
        />
      </Modal>
    </div>
  );
};

const CardSkeleton = () => (
  <div className="overflow-hidden rounded-lg border border-border bg-surface">
    <div className="h-12 border-b border-border bg-surface-soft" />
    <div className="space-y-3 p-4">
      {[0, 1, 2, 3, 4].map((item) => (
        <div key={item} className="h-12 animate-pulse rounded-lg bg-surface-soft/75" />
      ))}
    </div>
  </div>
);
