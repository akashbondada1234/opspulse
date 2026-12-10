import { Link } from 'react-router-dom';
import { ArrowRight, Siren } from 'lucide-react';
import Badge from '../common/Badge';
import EmptyState from '../common/EmptyState';
import { formatRelativeTime } from '../../utils/format';

export default function RecentIncidents({ incidents }) {
  if (!incidents || incidents.length === 0) {
    return (
      <EmptyState
        icon={<Siren size={20} />}
        title="No incidents recorded"
        description="Open an incident when a service degrades or fails."
        action={
          <Link className="text-link" to="/incidents">
            Go to incidents <ArrowRight size={14} />
          </Link>
        }
      />
    );
  }

  return (
    <ul className="activity-list">
      {incidents.map((incident) => (
        <li className="activity-list__item" key={incident._id}>
          <div className="activity-list__main">
            <Link className="activity-list__title" to={`/incidents/${incident._id}`}>
              {incident.title}
            </Link>
            <p className="activity-list__meta">
              {incident.service?.name || 'Service removed'} · {formatRelativeTime(incident.createdAt)}
            </p>
          </div>
          <div className="activity-list__badges">
            <Badge kind="severity" value={incident.severity} />
            <Badge kind="incidentStatus" value={incident.status} />
          </div>
        </li>
      ))}
    </ul>
  );
}
