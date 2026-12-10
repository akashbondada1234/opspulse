import { useState } from 'react';
import toast from 'react-hot-toast';
import Modal from '../common/Modal';
import Button from '../common/Button';
import FormField from '../common/FormField';
import { servicesApi } from '../../services/api';

const environmentOptions = ['Development', 'Staging', 'Production'];
const healthOptions = ['Operational', 'Degraded', 'Down', 'Maintenance'];

const emptyForm = {
  name: '',
  description: '',
  environment: 'Production',
  healthStatus: 'Operational',
};

const buildInitialValues = (service) =>
  service
    ? {
        name: service.name || '',
        description: service.description || '',
        environment: service.environment || 'Production',
        healthStatus: service.healthStatus || 'Operational',
      }
    : emptyForm;

const validate = (values) => {
  const errors = {};
  const name = values.name.trim();

  if (name.length < 2) {
    errors.name = 'Service name must be at least 2 characters.';
  } else if (name.length > 80) {
    errors.name = 'Service name cannot exceed 80 characters.';
  }

  if (values.description.trim().length > 500) {
    errors.description = 'Description cannot exceed 500 characters.';
  }

  return errors;
};

export default function ServiceForm({ open, service, onClose, onSaved }) {
  const [values, setValues] = useState(() => buildInitialValues(service));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const isEdit = Boolean(service);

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
      name: values.name.trim(),
      description: values.description.trim(),
      environment: values.environment,
      healthStatus: values.healthStatus,
    };

    try {
      if (isEdit) {
        await servicesApi.update(service._id, payload);
        toast.success('Service updated');
      } else {
        await servicesApi.create(payload);
        toast.success('Service created');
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
      title={isEdit ? 'Edit service' : 'Create service'}
      description={
        isEdit
          ? 'Keep service metadata and health status current.'
          : 'Register an application or platform component that incidents and deployments can reference.'
      }
      onClose={busy ? () => {} : onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form="service-form" disabled={busy}>
            {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Create service'}
          </Button>
        </>
      }
    >
      <form id="service-form" className="form-grid" onSubmit={handleSubmit} noValidate>
        {formError ? (
          <p className="form-alert" role="alert">
            {formError}
          </p>
        ) : null}

        <FormField label="Service name" htmlFor="service-name" error={errors.name} required>
          <input
            id="service-name"
            className="input"
            value={values.name}
            onChange={updateField('name')}
            maxLength={80}
            placeholder="Payments API"
            aria-invalid={Boolean(errors.name)}
          />
        </FormField>

        <div className="form-grid form-grid--two">
          <FormField label="Environment" htmlFor="service-environment" error={errors.environment}>
            <select
              id="service-environment"
              className="select"
              value={values.environment}
              onChange={updateField('environment')}
            >
              {environmentOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Health status" htmlFor="service-health" error={errors.healthStatus}>
            <select
              id="service-health"
              className="select"
              value={values.healthStatus}
              onChange={updateField('healthStatus')}
            >
              {healthOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField
          label="Description"
          htmlFor="service-description"
          error={errors.description}
          hint="Explain what the service does and who owns it."
        >
          <textarea
            id="service-description"
            className="textarea"
            rows={4}
            value={values.description}
            onChange={updateField('description')}
            maxLength={500}
            placeholder="Processes card payments, refunds, and payment status webhooks."
          />
        </FormField>
      </form>
    </Modal>
  );
}
