import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Modal from '../common/Modal';
import Button from '../common/Button';
import FormField from '../common/FormField';
import { deploymentsApi } from '../../services/api';
import { toDateTimeInputValue } from '../../utils/format';

const environmentOptions = ['Development', 'Staging', 'Production'];
const statusOptions = ['Successful', 'Failed', 'In Progress', 'Rolled Back'];

const emptyForm = {
  service: '',
  version: '',
  environment: 'Production',
  status: 'Successful',
  deployedAt: '',
  releaseNotes: '',
};

const buildInitialValues = (deployment) =>
  deployment
    ? {
        service: deployment.service?._id || deployment.service || '',
        version: deployment.version || '',
        environment: deployment.environment || 'Production',
        status: deployment.status || 'Successful',
        deployedAt: toDateTimeInputValue(deployment.deployedAt),
        releaseNotes: deployment.releaseNotes || '',
      }
    : { ...emptyForm, deployedAt: toDateTimeInputValue() };

const validate = (values) => {
  const errors = {};

  if (!values.service) errors.service = 'Choose the deployed service.';

  const version = values.version.trim();
  if (!version) {
    errors.version = 'Version is required.';
  } else if (version.length > 50) {
    errors.version = 'Version cannot exceed 50 characters.';
  }

  if (!environmentOptions.includes(values.environment)) {
    errors.environment = 'Choose an environment.';
  }

  if (!statusOptions.includes(values.status)) {
    errors.status = 'Choose a deployment status.';
  }

  if (!values.deployedAt || Number.isNaN(new Date(values.deployedAt).getTime())) {
    errors.deployedAt = 'Enter a valid deployment date and time.';
  }

  if (values.releaseNotes.trim().length > 2000) {
    errors.releaseNotes = 'Release notes cannot exceed 2000 characters.';
  }

  return errors;
};

export default function DeploymentForm({ open, deployment, services, onClose, onSaved }) {
  const [values, setValues] = useState(() => buildInitialValues(deployment));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const isEdit = Boolean(deployment);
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
      service: values.service,
      version: values.version.trim(),
      environment: values.environment,
      status: values.status,
      releaseNotes: values.releaseNotes.trim(),
      deployedAt: new Date(values.deployedAt).toISOString(),
    };

    try {
      if (isEdit) {
        await deploymentsApi.update(deployment._id, payload);
        toast.success('Deployment updated');
      } else {
        await deploymentsApi.create(payload);
        toast.success('Deployment recorded');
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
      title={isEdit ? 'Edit deployment' : 'Record deployment'}
      description={
        isEdit
          ? 'Update the release details or deployment outcome.'
          : 'Log a release against a service for the deployment history.'
      }
      onClose={busy ? () => {} : onClose}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form="deployment-form" disabled={busy || sortedServices.length === 0}>
            {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Record deployment'}
          </Button>
        </>
      }
    >
      <form id="deployment-form" className="form-grid" onSubmit={handleSubmit} noValidate>
        {formError ? (
          <p className="form-alert" role="alert">
            {formError}
          </p>
        ) : null}

        {sortedServices.length === 0 ? (
          <p className="form-alert">
            You need at least one service before recording a deployment.{' '}
            <Link to="/services" onClick={onClose}>
              Create a service
            </Link>
            .
          </p>
        ) : null}

        <div className="form-grid form-grid--two">
          <FormField label="Service" htmlFor="deployment-service" error={errors.service} required>
            <select
              id="deployment-service"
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

          <FormField label="Version" htmlFor="deployment-version" error={errors.version} required>
            <input
              id="deployment-version"
              className="input"
              value={values.version}
              onChange={updateField('version')}
              maxLength={50}
              placeholder="v2.8.1"
              aria-invalid={Boolean(errors.version)}
            />
          </FormField>
        </div>

        <div className="form-grid form-grid--two">
          <FormField
            label="Environment"
            htmlFor="deployment-environment"
            error={errors.environment}
          >
            <select
              id="deployment-environment"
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

          <FormField label="Status" htmlFor="deployment-status" error={errors.status}>
            <select
              id="deployment-status"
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

        <FormField
          label="Deployed at"
          htmlFor="deployment-date"
          error={errors.deployedAt}
          required
          hint="Uses your local timezone."
        >
          <input
            id="deployment-date"
            type="datetime-local"
            className="input"
            value={values.deployedAt}
            onChange={updateField('deployedAt')}
            aria-invalid={Boolean(errors.deployedAt)}
          />
        </FormField>

        <FormField
          label="Release notes"
          htmlFor="deployment-notes"
          error={errors.releaseNotes}
          hint="Summarise the change and any rollout considerations."
        >
          <textarea
            id="deployment-notes"
            className="textarea"
            rows={4}
            value={values.releaseNotes}
            onChange={updateField('releaseNotes')}
            maxLength={2000}
            placeholder="Improved retry handling for processor timeouts."
          />
        </FormField>
      </form>
    </Modal>
  );
}
