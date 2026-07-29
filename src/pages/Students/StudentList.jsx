import React, { useEffect, useMemo, useState } from 'react';
import { FiGrid, FiList, FiPlus, FiSearch } from 'react-icons/fi';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { ResourceForm } from '../../components/common/ResourceForm';
import { Table } from '../../components/common/Table';
import { ENDPOINTS, createResource, deleteResource, fetchAcademicOverview, updateResource } from '../../services/api';
import { resourceConfigs } from '../../config/academicResources';
import {
  formatClass,
  formatUser,
  getId,
  initials,
  normalizeForSearch,
  shortId,
} from '../../utils/formatters';

const config = resourceConfigs.students;

const ProgressCell = ({ value }) => {
  if (value === null) return <span className="text-xs font-bold text-soft-muted">Non pointé</span>;

  const color = value >= 90 ? 'bg-success' : value >= 80 ? 'bg-warning' : 'bg-danger';

  return (
    <div className="flex min-w-[120px] items-center gap-3">
      <div className="h-1.5 w-16 rounded-full bg-surface-soft">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
      <span className="text-xs font-extrabold text-muted">{value} %</span>
    </div>
  );
};

const StudentCell = ({ student }) => (
  <div className="flex min-w-[190px] items-center gap-3">
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-extrabold text-white shadow-[0_8px_18px_rgba(85,56,238,0.18)]">
      {initials(student)}
    </div>
    <div className="min-w-0">
      <p className="truncate font-extrabold text-ink">{formatUser(student)}</p>
      <p className="truncate text-xs font-semibold text-soft-muted">
        {typeof student === 'object' && student?.email ? student.email : shortId(student)}
      </p>
    </div>
  </div>
);

const averageBadge = (value) => {
  if (value === null) return <span className="text-xs font-bold text-soft-muted">-</span>;
  const variant = value >= 14 ? 'success' : value >= 10 ? 'warning' : 'danger';
  return <Badge variant={variant}>{value.toFixed(1)}</Badge>;
};

export const StudentList = () => {
  const [overview, setOverview] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRows, setSelectedRows] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const formId = 'student-enrollment-form';

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      setOverview(await fetchAcademicOverview());
      setSelectedRows([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const rows = useMemo(() => {
    const enrollments = overview.studentClasses || [];
    const grades = overview.grades || [];
    const attendances = overview.attendances || [];

    return enrollments.map((enrollment) => {
      const studentId = getId(enrollment.studentId);
      const studentGrades = grades.filter((grade) => getId(grade.studentId) === studentId);
      const studentAttendances = attendances.filter((attendance) => getId(attendance.studentId) === studentId);
      const presentCount = studentAttendances.filter((attendance) => attendance.status === 'present').length;
      const average = studentGrades.length
        ? studentGrades.reduce((total, grade) => total + Number(grade.value || 0), 0) / studentGrades.length
        : null;
      const presence = studentAttendances.length ? Math.round((presentCount / studentAttendances.length) * 100) : null;

      return {
        ...enrollment,
        studentName: formatUser(enrollment.studentId),
        matricule:
          typeof enrollment.studentId === 'object'
            ? enrollment.studentId.registrationNumber || shortId(enrollment.studentId)
            : shortId(enrollment.studentId),
        presence,
        average,
      };
    });
  }, [overview]);

  const filteredRows = useMemo(() => {
    const query = normalizeForSearch(search);

    return rows.filter((row) => {
      const matchesSearch = !query || normalizeForSearch(`${row.studentName} ${row.matricule} ${formatClass(row.classId)}`).includes(query);
      const matchesClass = classFilter === 'all' || getId(row.classId) === classFilter;
      const matchesStatus = statusFilter === 'all' || row.status === statusFilter;
      return matchesSearch && matchesClass && matchesStatus;
    });
  }, [rows, search, classFilter, statusFilter]);

  const columns = [
    {
      key: 'studentId',
      label: 'Élève',
      render: (row) => <StudentCell student={row.studentId} />,
    },
    { key: 'matricule', label: 'Matricule', type: 'strong' },
    { key: 'classId', label: 'Classe', type: 'class' },
    { key: 'academicYear', label: 'Année' },
    {
      key: 'presence',
      label: 'Présence',
      render: (row) => <ProgressCell value={row.presence} />,
    },
    {
      key: 'average',
      label: 'Moyenne',
      render: (row) => averageBadge(row.average),
    },
    { key: 'status', label: 'Statut', type: 'enrollmentStatus' },
  ];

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
        await updateResource(ENDPOINTS.studentClasses, editingRow._id || editingRow.id, payload);
      } else {
        await createResource(ENDPOINTS.studentClasses, payload);
      }

      setModalOpen(false);
      setEditingRow(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const removeRow = async (row) => {
    if (!window.confirm(`Supprimer l’inscription de ${formatUser(row.studentId)} ?`)) return;

    try {
      setError('');
      await deleteResource(ENDPOINTS.studentClasses, row._id || row.id);
      await loadData();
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
            <span className="text-ink">Inscriptions élèves</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FiList className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-extrabold text-ink">Inscriptions élèves</h1>
                <Badge variant="primary">{rows.length}</Badge>
              </div>
              <p className="mt-1 text-sm font-semibold text-muted">
                Affectez les élèves aux classes et suivez présence, moyenne et statut.
              </p>
            </div>
          </div>
        </div>

        <Button icon={FiPlus} onClick={openCreateModal}>
          Nouvelle inscription
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid w-full gap-3 md:grid-cols-[minmax(220px,1.2fr)_180px_160px] xl:max-w-3xl">
          <Input
            icon={FiSearch}
            placeholder="Rechercher une inscription..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Input as="select" value={classFilter} onChange={(event) => setClassFilter(event.target.value)}>
            <option value="all">Classe : toutes</option>
            {(overview.classes || []).map((schoolClass) => (
              <option key={schoolClass._id} value={schoolClass._id}>
                {formatClass(schoolClass)}
              </option>
            ))}
          </Input>
          <Input as="select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">Statut : tous</option>
            <option value="active">Actif</option>
            <option value="inactive">Inactif</option>
          </Input>
        </div>

        <div className="flex items-center gap-2">
          <button className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary" type="button" title="Vue liste">
            <FiList />
          </button>
          <button className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-soft-muted" type="button" title="Vue grille">
            <FiGrid />
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-warning/25 bg-warning/[0.12] px-4 py-3 text-sm font-bold text-amber-800">
          API indisponible : {error}
        </div>
      )}

      {loading ? (
        <div className="overflow-hidden rounded-lg border border-border bg-surface">
          <div className="h-12 border-b border-border bg-surface-soft" />
          <div className="space-y-3 p-4">
            {[0, 1, 2, 3, 4].map((item) => (
              <div key={item} className="h-12 animate-pulse rounded-lg bg-surface-soft/75" />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <Table
            columns={columns}
            data={filteredRows}
            selectedRows={selectedRows}
            onSelectRow={toggleRow}
            onSelectAll={toggleAll}
            actions={{ edit: openEditModal, delete: removeRow }}
            emptyLabel="Aucune inscription"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-bold text-soft-muted">
            <span>
              {filteredRows.length} sur {rows.length} inscription(s) / {selectedRows.length} sélectionné(s)
            </span>
            <span>Connecté au service académique existant</span>
          </div>
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingRow ? 'Modifier une inscription' : 'Nouvelle inscription'}
        onConfirm={() => document.getElementById(formId)?.requestSubmit()}
      >
        <ResourceForm
          id={formId}
          fields={config.fields}
          initialData={editingRow}
          referenceData={{ classes: overview.classes || [] }}
          onSubmit={saveRow}
        />
      </Modal>
    </div>
  );
};
