import { useCallback, useMemo, useState } from 'react';
import { Plus, Rocket, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader';
import Panel from '../components/common/Panel';
import SearchInput from '../components/common/SearchInput';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import Pagination from '../components/common/Pagination';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import DeploymentTable from '../components/deployments/DeploymentTable';
import DeploymentForm from '../components/deployments/DeploymentForm';
import useAsyncData from '../hooks/useAsyncData';
import useDebouncedValue from '../hooks/useDebouncedValue';
import { deploymentsApi, servicesApi } from '../services/api';

const environmentOptions = ['Development', 'Staging', 'Production'];
const statusOptions = ['Successful', 'Failed', 'In Progress', 'Rolled Back'];
const pageSize = 10;

export default function Deployments() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const [service, setService] = useState('');
  const [environment, setEnvironment] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const [formState, setFormState] = useState({ open: false, deployment: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const params = useMemo(() => {
    const query = { page, limit: pageSize };
    if (debouncedSearch.trim()) query.search = debouncedSearch.trim();
    if (service) query.service = service;
    if (environment) query.environment = environment;
    if (status) query.status = status;
    return query;
  }, [page, debouncedSearch, service, environment, status]);

  const loadDeployments = useCallback(() => deploymentsApi.list(params), [params]);
  const loadServices = useCallback(() => servicesApi.list().then((response) => response.data), []);

  const { data, loading, error, reload } = useAsyncData(loadDeployments);
  const { data: serviceData } = useAsyncData(loadServices);

  const services = serviceData ?? [];
  const deployments = data?.data ?? [];
  const pagination = data?.pagination;
  const hasFilters = Boolean(debouncedSearch || service || environment || status);

  const clearFilters = () => {
    setSearch('');
    setService('');
    setEnvironment('');
    setStatus('');
    setPage(1);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      await deploymentsApi.remove(deleteTarget._id);
      toast.success('Deployment deleted');
      setDeleteTarget(null);

      if (deployments.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        reload();
      }
    } catch (deleteError) {
      toast.error(deleteError.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page">
      <PageHeader
        eyebrow="Release history"
        title="Deployments"
        description="Record releases per service and keep an auditable deployment history."
        actions={
          <Button onClick={() => setFormState({ open: true, deployment: null })}>
            <Plus size={16} /> Record deployment
          </Button>
        }
      />

      <Panel>
        <div className="toolbar">
          <SearchInput
            id="deployment-search"
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="Search by version or release notes"
          />

          <div className="toolbar__filters">
            <select
              className="select select--compact"
              value={service}
              onChange={(event) => {
                setService(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by service"
            >
              <option value="">All services</option>
              {services.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>

            <select
              className="select select--compact"
              value={environment}
              onChange={(event) => {
                setEnvironment(event.target.value);
                setPage(1);
              }}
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
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by deployment status"
            >
              <option value="">All statuses</option>
              {statusOptions.map((option) => (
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

        {loading && !data ? <LoadingState label="Loading deployments…" rows={5} /> : null}

        {error ? (
          <ErrorState
            title="Unable to load deployments"
            message={error.message}
            onRetry={reload}
          />
        ) : null}

        {!error && data && deployments.length === 0 ? (
          <EmptyState
            icon={<Rocket size={20} />}
            title={hasFilters ? 'No deployments match these filters' : 'No deployments recorded yet'}
            description={
              hasFilters
                ? 'Try a different search term or clear the active filters.'
                : 'Record the first release to start building deployment history.'
            }
            action={
              hasFilters ? (
                <Button variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : (
                <Button onClick={() => setFormState({ open: true, deployment: null })}>
                  <Plus size={16} /> Record deployment
                </Button>
              )
            }
          />
        ) : null}

        {!error && deployments.length > 0 ? (
          <>
            <DeploymentTable
              deployments={deployments}
              onEdit={(deployment) => setFormState({ open: true, deployment })}
              onDelete={setDeleteTarget}
            />
            <Pagination
              pagination={pagination}
              onPageChange={setPage}
              itemLabel="deployments"
            />
          </>
        ) : null}
      </Panel>

      {formState.open ? (
        <DeploymentForm
          open
          deployment={formState.deployment}
          services={services}
          onClose={() => setFormState({ open: false, deployment: null })}
          onSaved={reload}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete deployment?"
        description={
          deleteTarget
            ? `Deployment ${deleteTarget.version} for ${
                deleteTarget.service?.name || 'this service'
              } will be permanently removed.`
            : ''
        }
        confirmLabel="Delete deployment"
        busy={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
