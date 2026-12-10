import { useCallback, useMemo, useState } from 'react';
import { Plus, RotateCcw, Siren } from 'lucide-react';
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
import IncidentTable from '../components/incidents/IncidentTable';
import IncidentForm from '../components/incidents/IncidentForm';
import useAsyncData from '../hooks/useAsyncData';
import useDebouncedValue from '../hooks/useDebouncedValue';
import { incidentsApi, servicesApi } from '../services/api';

const severityOptions = ['Critical', 'High', 'Medium', 'Low'];
const statusOptions = ['Open', 'Investigating', 'Resolved'];
const pageSize = 10;

export default function Incidents() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const [severity, setSeverity] = useState('');
  const [status, setStatus] = useState('');
  const [service, setService] = useState('');
  const [page, setPage] = useState(1);

  const [formState, setFormState] = useState({ open: false, incident: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const params = useMemo(() => {
    const query = { page, limit: pageSize };
    if (debouncedSearch.trim()) query.search = debouncedSearch.trim();
    if (severity) query.severity = severity;
    if (status) query.status = status;
    if (service) query.service = service;
    return query;
  }, [page, debouncedSearch, severity, status, service]);

  const loadIncidents = useCallback(() => incidentsApi.list(params), [params]);
  const loadServices = useCallback(() => servicesApi.list().then((response) => response.data), []);

  const { data, loading, error, reload } = useAsyncData(loadIncidents);
  const { data: serviceData } = useAsyncData(loadServices);

  const services = serviceData ?? [];
  const incidents = data?.data ?? [];
  const pagination = data?.pagination;
  const hasFilters = Boolean(debouncedSearch || severity || status || service);

  const clearFilters = () => {
    setSearch('');
    setSeverity('');
    setStatus('');
    setService('');
    setPage(1);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      await incidentsApi.remove(deleteTarget._id);
      toast.success('Incident deleted');
      setDeleteTarget(null);

      if (incidents.length === 1 && page > 1) {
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
        eyebrow="Incident management"
        title="Incidents"
        description="Track, triage, and resolve operational issues across your services."
        actions={
          <Button onClick={() => setFormState({ open: true, incident: null })}>
            <Plus size={16} /> New incident
          </Button>
        }
      />

      <Panel>
        <div className="toolbar">
          <SearchInput
            id="incident-search"
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="Search incidents by title"
          />

          <div className="toolbar__filters">
            <select
              className="select select--compact"
              value={severity}
              onChange={(event) => {
                setSeverity(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by severity"
            >
              <option value="">All severities</option>
              {severityOptions.map((option) => (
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
              aria-label="Filter by status"
            >
              <option value="">All statuses</option>
              {statusOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>

            <select
              className="select select--compact"
              value={service}
              onChange={(event) => {
                setService(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by affected service"
            >
              <option value="">All services</option>
              {services.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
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

        {loading && !data ? <LoadingState label="Loading incidents…" rows={5} /> : null}

        {error ? (
          <ErrorState title="Unable to load incidents" message={error.message} onRetry={reload} />
        ) : null}

        {!error && data && incidents.length === 0 ? (
          <EmptyState
            icon={<Siren size={20} />}
            title={hasFilters ? 'No incidents match these filters' : 'No incidents recorded yet'}
            description={
              hasFilters
                ? 'Try a different search term or clear the active filters.'
                : 'Create the first incident to start tracking operational issues.'
            }
            action={
              hasFilters ? (
                <Button variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : (
                <Button onClick={() => setFormState({ open: true, incident: null })}>
                  <Plus size={16} /> Create incident
                </Button>
              )
            }
          />
        ) : null}

        {!error && incidents.length > 0 ? (
          <>
            <IncidentTable
              incidents={incidents}
              onEdit={(incident) => setFormState({ open: true, incident })}
              onDelete={setDeleteTarget}
            />
            <Pagination
              pagination={pagination}
              onPageChange={setPage}
              itemLabel="incidents"
            />
          </>
        ) : null}
      </Panel>

      {formState.open ? (
        <IncidentForm
          open
          incident={formState.incident}
          services={services}
          onClose={() => setFormState({ open: false, incident: null })}
          onSaved={reload}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete incident?"
        description={
          deleteTarget
            ? `"${deleteTarget.title}" will be permanently removed. This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete incident"
        busy={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
