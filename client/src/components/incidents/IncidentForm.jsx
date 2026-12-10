import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Modal from '../common/Modal';
import Button from '../common/Button';
import FormField from '../common/FormField';
import { incidentsApi } from '../../services/api';

const severityOptions = ['Critical', 'High', 'Medium', 'Low'];
const statusOptions = ['Open', 'Investigating', 'Resolved'];

const emptyForm = {
  title: '',
  description: '',
  severity: 'Medium',
  status: 'Open',
  service: '',
  assignedTo: '',
  resolutionNotes: '',
};

const buildInitialValues = (incident) =>
  incident
    ? {
        title: incident.title || '',
        description: incident.description || '',
        severity: incident.severity || 'Medium',
        status: incident.status || 'Open',
        service: incident.service?._id || incident.service || '',
        assignedTo: incident.assignedTo || '',
        resolutionNotes: incident.resolutionNotes || '',
      }
    : emptyForm;

const validate = (values) => {
  const errors = {};

  if (values.title.trim().length < 3) {
    errors.title = 'Title must be at least 3 characters.';
  } else if (values.title.trim().length > 120) {
    errors.title = 'Title cannot exceed 120 characters.';
  }

  if (values.description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters.';
  } else if (values.description.trim().length > 2000) {
    errors.description = 'Description cannot exceed 2000 characters.';
  }

  if (!severityOptions.includes(values.severity)) {
    errors.severity = 'Choose a severity.';
  }

  if (!values.service) {
    errors.service = 'Choose the affected service.';
  }

  if (values.assignedTo.trim().length > 80) {
    errors.assignedTo = 'Assignee cannot exceed 80 characters.';
  }

  if (values.resolutionNotes.trim().length > 2000) {
    errors.resolutionNotes = 'Resolution notes cannot exceed 2000 characters.';
  }

  return errors;
};

export default function IncidentForm({ open, incident, services, onClose, onSaved }) {
  const [values, setValues] = useState(() => buildInitialValues(incident));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const isEdit = Boolean(incident);
  const sortedServices = useMemo(
    () => [...services].sort((a, b) => a.name.localeCompare(b.name)),
    [services]
  );

  const updateField = (field) => (event) => {
    setValues((previous) => ({ ...previous, [field]: event.target.value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validate(values);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setBusy(true);
    setFormError('');

    const payload = {
      title: values.title.trim(),
      description: values.description.trim(),
      severity: values.severity,
      status: values.status,
      service: values.service,
      assignedTo: values.assignedTo.trim(),
      resolutionNotes: values.resolutionNotes.trim(),
    };

    try {
      if (isEdit) {
        await incidentsApi.update(incident._id, payload);
        toast.success('Incident updated');
      } else {
        await incidentsApi.create(payload);
        toast.success('Incident created');
      }
      onSaved();
      onClose();
    } catch (error) {
      const fieldErrors = {};
      error.errors?.forEach((item) => {
        fieldErrors[item.field] = item.message;
      });
      setErrors(fieldErrors);
      setFormError(
        Object.keys(fieldErrors).length > 0 ? 'Check the highlighted fields.' : error.message
      );
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      title={isEdit ? 'Edit incident' : 'Create incident'}
      description={
        isEdit
          ? 'Update the incident details or resolution information.'
          : 'Record an operational issue against the affected service.'
      }
      onClose={busy ? () => {} : onClose}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form="incident-form" disabled={busy || sortedServices.length === 0}>
            {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Create incident'}
          </Button>
        </>
      }
    >
      <form id="incident-form" className="form-grid" onSubmit={handleSubmit} noValidate>
        {formError ? (
          <p className="form-alert" role="alert">
            {formError}
          </p>
        ) : null}

        {sortedServices.length === 0 ? (
          <p className="form-alert">
            You need at least one service before creating an incident.{' '}
            <Link to="/services" onClick={onClose}>
              Create a service
            </Link>
            .
          </p>
        ) : null}

        <FormField label="Title" htmlFor="incident-title" error={errors.title} required>
          <input
            id="incident-title"
            className="input"
            value={values.title}
            onChange={updateField('title')}
            maxLength={120}
            placeholder="Checkout latency spike"
            aria-invalid={Boolean(errors.title)}
          />
        </FormField>

        <div className="form-grid form-grid--two">
          <FormField label="Severity" htmlFor="incident-severity" error={errors.severity} required>
            <select
              id="incident-severity"
              className="select"
              value={values.severity}
              onChange={updateField('severity')}
              aria-invalid={Boolean(errors.severity)}
            >
              {severityOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Status" htmlFor="incident-status" error={errors.status}>
            <select
              id="incident-status"
              className="select"
              value={values.status}
              onChange={updateField('status')}
            >
              {statusOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <div className="form-grid form-grid--two">
          <FormField
            label="Affected service"
            htmlFor="incident-service"
            error={errors.service}
            required
          >
            <select
              id="incident-service"
              className="select"
              value={values.service}
              onChange={updateField('service')}
              aria-invalid={Boolean(errors.service)}
            >
              <option value="">Select a service</option>
              {sortedServices.map((service) => (
                <option key={service._id} value={service._id}>
                  {service.name} · {service.environment}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            label="Assigned to"
            htmlFor="incident-assignee"
            error={errors.assignedTo}
            hint="Team or engineer responsible for the incident."
          >
            <input
              id="incident-assignee"
              className="input"
              value={values.assignedTo}
              onChange={updateField('assignedTo')}
              maxLength={80}
              placeholder="Payments Team"
            />
          </FormField>
        </div>

        <FormField
          label="Description"
          htmlFor="incident-description"
          error={errors.description}
          required
        >
          <textarea
            id="incident-description"
            className="textarea"
            rows={4}
            value={values.description}
            onChange={updateField('description')}
            maxLength={2000}
            placeholder="Describe the symptoms, impact, and scope of the incident."
            aria-invalid={Boolean(errors.description)}
          />
        </FormField>

        <FormField
          label="Resolution notes"
          htmlFor="incident-resolution"
          error={errors.resolutionNotes}
          hint="Add the fix or mitigation once the incident is resolved."
        >
          <textarea
            id="incident-resolution"
            className="textarea"
            rows={3}
            value={values.resolutionNotes}
            onChange={updateField('resolutionNotes')}
            maxLength={2000}
            placeholder="Connection pool increased and alert thresholds reviewed."
          />
        </FormField>
      </form>
    </Modal>
  );
}
