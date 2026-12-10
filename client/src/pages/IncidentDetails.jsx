import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Panel from '../components/common/Panel';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import IncidentForm from '../components/incidents/IncidentForm';
import IncidentStatusEditor from '../components/incidents/IncidentStatusEditor';
import useAsyncData from '../hooks/useAsyncData';
import { incidentsApi, servicesApi } from '../services/api';
import { formatDate, formatDateTime } from '../utils/format';

export default function IncidentDetails() {
  const { id } = useParams();
  const [editOpen, setEditOpen] = useState(false);

  const loadIncident = useCallback(() => incidentsApi.get(id).then((response) => response.data), [id]);
  const loadServices = useCallback(() => servicesApi.list().then((response) => response.data), []);

  const { data: incident, loading, error, reload } = useAsyncData(loadIncident);
  const { data: serviceData } = useAsyncData(loadServices);

  const services = serviceData ?? [];

  if (loading && !incident) {
    return (
      <div className="page">
        <LoadingState label="Loading incident…" />
      </div>
    );
  }

  if (error) {
    const invalidReference =
      error.status === 404 ||
      (error.status === 400 && error.errors.some((item) => item.field === 'id'));

    return (
      <div className="page">
        <p className="back-link">
          <Link to="/incidents">
            <ArrowLeft size={15} /> Back to incidents
          </Link>
        </p>
        <ErrorState
          title={invalidReference ? 'Incident not found' : 'Unable to load incident'}
          message={
            invalidReference
              ? 'This incident may have been deleted or the link is incorrect.'
              : error.message
          }
          onRetry={invalidReference ? undefined : reload}
        />
      </div>
    );
  }

  if (!incident) return null;

  return (
    <div className="page">
      <p className="back-link">
        <Link to="/incidents">
          <ArrowLeft size={15} /> Back to incidents
        </Link>
      </p>

      <PageHeader
        eyebrow={incident.service?.name || 'Incident'}
        title={incident.title}
        description={`Incident reference ${incident._id}`}
        actions={
          <Button variant="secondary" onClick={() => setEditOpen(true)}>
            <Pencil size={15} /> Edit incident
          </Button>
        }
      />

      <div className="detail-badges">
        <Badge kind="severity" value={incident.severity} />
        <Badge kind="incidentStatus" value={incident.status} />
        <span className="chip">{incident.service?.environment || 'Unknown environment'}</span>
      </div>

      <div className="detail-layout">
        <div className="detail-layout__main">
          <Panel title="Description">
            <p className="prose">{incident.description}</p>
          </Panel>

          <IncidentStatusEditor incident={incident} onSaved={reload} />
        </div>

        <aside className="detail-layout__aside">
          <Panel title="Incident details">
            <dl className="detail-list">
              <div>
                <dt>Severity</dt>
                <dd>
                  <Badge kind="severity" value={incident.severity} />
                </dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  <Badge kind="incidentStatus" value={incident.status} />
                </dd>
              </div>
              <div>
                <dt>Affected service</dt>
                <dd>
                  {incident.service?.name || 'Service removed'}
                  {incident.service?.environment ? (
                    <span className="detail-list__sub">{incident.service.environment}</span>
                  ) : null}
                </dd>
              </div>
              <div>
                <dt>Assigned to</dt>
                <dd>{incident.assignedTo || 'Unassigned'}</dd>
              </div>
              <div>
                <dt>Created</dt>
                <dd>{formatDateTime(incident.createdAt)}</dd>
              </div>
              <div>
                <dt>Last updated</dt>
                <dd>{formatDateTime(incident.updatedAt)}</dd>
              </div>
            </dl>
          </Panel>

          {incident.resolutionNotes ? (
            <Panel title="Recorded resolution">
              <p className="prose prose--muted">{incident.resolutionNotes}</p>
            </Panel>
          ) : null}

          <Panel title="Timeline">
            <ol className="timeline">
              <li>
                <span className="timeline__dot" aria-hidden="true" />
                <div>
                  <p className="timeline__title">Incident created</p>
                  <p className="timeline__meta">{formatDate(incident.createdAt)}</p>
                </div>
              </li>
              <li>
                <span className="timeline__dot" aria-hidden="true" />
                <div>
                  <p className="timeline__title">Last updated</p>
                  <p className="timeline__meta">{formatDate(incident.updatedAt)}</p>
                </div>
              </li>
            </ol>
          </Panel>
        </aside>
      </div>

      {editOpen ? (
        <IncidentForm
          open
          incident={incident}
          services={services}
          onClose={() => setEditOpen(false)}
          onSaved={reload}
        />
      ) : null}
    </div>
  );
}
