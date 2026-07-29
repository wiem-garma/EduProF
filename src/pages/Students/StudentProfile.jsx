import React from 'react';
import { FiArrowLeft } from 'react-icons/fi';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { formatClass, formatDate, formatUser, statusLabel } from '../../utils/formatters';

export const StudentProfile = ({ student, onBack }) => {
  if (!student) return <p className="text-sm font-bold text-soft-muted">Inscription non trouvée</p>;

  return (
    <div className="space-y-4">
      <Button variant="secondary" icon={FiArrowLeft} onClick={onBack}>
        Retour
      </Button>
      <Card className="p-6">
        <h3 className="text-lg font-extrabold text-ink">{formatUser(student.studentId)}</h3>
        <div className="mt-5 grid gap-3 text-sm font-semibold text-muted md:grid-cols-2">
          <p>Classe : <span className="font-extrabold text-ink">{formatClass(student.classId)}</span></p>
          <p>Année : <span className="font-extrabold text-ink">{student.academicYear || '-'}</span></p>
          <p>Statut : <span className="font-extrabold text-ink">{statusLabel(student.status)}</span></p>
          <p>Inscrit le : <span className="font-extrabold text-ink">{formatDate(student.joinedAt)}</span></p>
        </div>
      </Card>
    </div>
  );
};
