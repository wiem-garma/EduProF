import React, { useState } from 'react';
import { Button } from '../../components/common/Button';
import { ResourceForm } from '../../components/common/ResourceForm';
import { ENDPOINTS, createResource, updateResource } from '../../services/api';
import { resourceConfigs } from '../../config/academicResources';

const config = resourceConfigs.students;

export const StudentForm = ({ initialData, referenceData = {}, onSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (payload) => {
    try {
      setLoading(true);
      setError('');
      if (initialData) {
        await updateResource(ENDPOINTS.studentClasses, initialData._id || initialData.id, payload);
      } else {
        await createResource(ENDPOINTS.studentClasses, payload);
      }
      onSuccess?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg border border-warning/25 bg-warning/[0.12] px-4 py-3 text-sm font-bold text-amber-800">
          API indisponible : {error}
        </div>
      )}
      <ResourceForm
        id="studentForm"
        fields={config.fields}
        initialData={initialData}
        referenceData={referenceData}
        onSubmit={handleSubmit}
      />
      <div className="flex justify-end gap-3">
        {onCancel && <Button variant="secondary" onClick={onCancel}>Annuler</Button>}
        <Button type="submit" form="studentForm" disabled={loading}>
          Enregistrer
        </Button>
      </div>
    </div>
  );
};
