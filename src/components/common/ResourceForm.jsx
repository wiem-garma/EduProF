import React, { useEffect, useMemo, useState } from 'react';
import { Input } from './Input';
import { formatClass, formatSubject, getId, shortId, toDateInputValue } from '../../utils/formatters';

const referenceFormatters = {
  classes: formatClass,
  subjects: formatSubject,
};

const getInitialValue = (field, initialData) => {
  const value = initialData?.[field.name];

  if (value !== undefined && value !== null) {
    if (field.name.endsWith('Id')) return getId(value);
    if (field.type === 'date') return toDateInputValue(value);
    return value;
  }

  if (field.defaultValue !== undefined) return field.defaultValue;
  if (field.type === 'select' && field.required) return field.options?.[0]?.value || '';
  return '';
};

const preparePayload = (fields, form) =>
  fields.reduce((payload, field) => {
    const value = form[field.name];

    if ((value === '' || value === null || value === undefined) && !field.required) {
      return payload;
    }

    if (field.type === 'number') {
      payload[field.name] = value === '' ? undefined : Number(value);
      return payload;
    }

    payload[field.name] = value;
    return payload;
  }, {});

const getReferenceLabel = (field, option) => {
  const formatter = referenceFormatters[field.referenceKey];
  if (formatter) return formatter(option);
  return option?.name || option?.title || option?.email || shortId(option);
};

export const ResourceForm = ({ id, fields, initialData, referenceData = {}, onSubmit }) => {
  const initialValues = useMemo(
    () =>
      fields.reduce((values, field) => {
        values[field.name] = getInitialValue(field, initialData);
        return values;
      }, {}),
    [fields, initialData]
  );
  const [form, setForm] = useState(initialValues);

  useEffect(() => {
    setForm(initialValues);
  }, [initialValues]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(preparePayload(fields, form));
  };

  return (
    <form id={id} onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
      {fields.map((field) => {
        if (field.type === 'reference') {
          const options = referenceData[field.referenceKey] || [];

          if (options.length > 0) {
            return (
              <Input
                key={field.name}
                as="select"
                label={field.label}
                name={field.name}
                value={form[field.name]}
                onChange={updateField}
                required={field.required}
              >
                <option value="" disabled={field.required}>
                  {field.required ? field.placeholder : `Sans ${field.label.toLowerCase()}`}
                </option>
                {options.map((option) => {
                  const optionId = getId(option);
                  return (
                    <option key={optionId} value={optionId}>
                      {getReferenceLabel(field, option)}
                    </option>
                  );
                })}
              </Input>
            );
          }
        }

        if (field.type === 'select') {
          return (
            <Input
              key={field.name}
              as="select"
              label={field.label}
              name={field.name}
              value={form[field.name]}
              onChange={updateField}
              required={field.required}
            >
              {field.options?.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Input>
          );
        }

        if (field.type === 'textarea') {
          return (
            <div key={field.name} className="md:col-span-2">
              <Input
                as="textarea"
                label={field.label}
                name={field.name}
                value={form[field.name]}
                onChange={updateField}
                placeholder={field.placeholder}
                required={field.required}
              />
            </div>
          );
        }

        return (
          <Input
            key={field.name}
            label={field.label}
            name={field.name}
            type={field.type === 'reference' ? 'text' : field.type || 'text'}
            min={field.min}
            max={field.max}
            step={field.step}
            value={form[field.name]}
            onChange={updateField}
            placeholder={field.placeholder}
            required={field.required}
          />
        );
      })}
    </form>
  );
};
