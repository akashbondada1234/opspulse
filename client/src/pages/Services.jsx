import { useCallback, useMemo, useState } from 'react';
import { Plus, RotateCcw, Server } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader';
import Panel from '../components/common/Panel';
import SearchInput from '../components/common/SearchInput';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import ServiceTable from '../components/services/ServiceTable';
import ServiceForm from '../components/services/ServiceForm';
import useAsyncData from '../hooks/useAsyncData';
import useDebouncedValue from '../hooks/useDebouncedValue';
import { servicesApi } from '../services/api';

const environmentOptions = ['Development', 'Staging', 'Production'];
const healthOptions = ['Operational', 'Degraded', 'Down', 'Maintenance'];

export default function Services() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const [environment, setEnvironment] = useState('');
  const [healthStatus, setHealthStatus] = useState('');

  const [formState, setFormState] = useState({ open: false, service: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const params = useMemo(() => {
    const query = {};
    if (debouncedSearch.trim()) query.search = debouncedSearch.trim();
    if (environment) query.environment = environment;
    if (healthStatus) query.healthStatus = healthStatus;
    return query;
  }, [debouncedSearch, environment, healthStatus]);

  const loadServices = useCallback(
    () => servicesApi.list(params).then((response) => response.data),
    [params]
  );
  const { data, loading, error, reload } = useAsyncData(loadServices);

  const services = data ?? [];
  const hasFilters = Boolean(debouncedSearch || environment || healthStatus);

  const clearFilters = () => {
    setSearch('');
    setEnvironment('');
    setHealthStatus('');
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      await servicesApi.remove(deleteTarget._id);
      toast.success('Service deleted');
      setDeleteTarget(null);
      reload();
    } catch (deleteError) {
      toast.error(deleteError.message);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page">
      <PageHeader
        eyebrow="Service catalogue"
        title="Services"
        description="Register the applications and platforms that incidents and deployments reference."
        actions={
          <Button onClick={() => setFormState({ open: true, service: null })}>
            <Plus size={16} /> New service
          </Button>
        }
      />

      <Panel>
        <div className="toolbar">
          <SearchInput
            id="service-search"
            value={search}
            onChange={setSearch}
            placeholder="Search services by name"
          />

          <div className="toolbar__filters">
            <select
              className="select select--compact"
              value={environment}
              onChange={(event) => setEnvironment(event.target.value)}
              aria-label="Filter by environment"
            >
              <option value="">All environments</option>
              {environmentOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>

            <select
              className="select select--compact"
              value={healthStatus}
              onChange={(event) => setHealthStatus(event.target.value)}
              aria-label="Filter by health status"
            >
              <option value="">All health statuses</option>
              {healthOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>

            {hasFilters ? (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <RotateCcw size={14} /> Clear
              </Button>
            ) : null}
          </div>
        </div>

        {loading && !data ? <LoadingState label="Loading services…" rows={4} /> : null}

        {error ? (
          <ErrorState title="Unable to load services" message={error.message} onRetry={reload} />
        ) : null}

        {!error && data && services.length === 0 ? (
          <EmptyState
            icon={<Server size={20} />}
            title={hasFilters ? 'No services match these filters' : 'No services registered yet'}
            description={
              hasFilters
                ? 'Try a different search term or clear the active filters.'
                : 'Add the first service so incidents and deployments can reference it.'
            }
            action={
              hasFilters ? (
                <Button variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : (
                <Button onClick={() => setFormState({ open: true, service: null })}>
                  <Plus size={16} /> Create service
                </Button>
              )
            }
          />
        ) : null}

        {!error && services.length > 0 ? (
          <ServiceTable
            services={services}
            onEdit={(service) => setFormState({ open: true, service })}
            onDelete={setDeleteTarget}
          />
        ) : null}
      </Panel>

      <p className="page-note">
        Services referenced by incidents or deployments cannot be deleted until those records are
        removed. This protects historical operational data.
      </p>

      {formState.open ? (
        <ServiceForm
          open
          service={formState.service}
          onClose={() => setFormState({ open: false, service: null })}
          onSaved={reload}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete service?"
        description={
          deleteTarget
            ? `"${deleteTarget.name}" will be permanently removed if it has no incidents or deployments.`
            : ''
        }
        confirmLabel="Delete service"
        busy={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
