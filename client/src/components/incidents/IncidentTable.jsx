import { Link } from 'react-router-dom';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import Badge from '../common/Badge';
import { formatDate, truncate } from '../../utils/format';

export default function IncidentTable({ incidents, onEdit, onDelete }) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Incident</th>
            <th scope="col">Severity</th>
            <th scope="col">Status</th>
            <th scope="col">Service</th>
            <th scope="col">Assigned</th>
            <th scope="col">Created</th>
            <th scope="col" className="data-table__actions-heading">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {incidents.map((incident) => (
            <tr key={incident._id}>
              <td>
                <Link className="data-table__primary" to={`/incidents/${incident._id}`}>
                  {incident.title}
                </Link>
                <p className="data-table__secondary">{truncate(incident.description, 70)}</p>
              </td>
              <td>
                <Badge kind="severity" value={incident.severity} />
              </td>
              <td>
                <Badge kind="incidentStatus" value={incident.status} />
              </td>
              <td>
                <span className="data-table__primary">{incident.service?.name || 'Service removed'}</span>
                {incident.service?.environment ? (
                  <p className="data-table__secondary">{incident.service.environment}</p>
                ) : null}
              </td>
              <td>{incident.assignedTo || <span className="text-muted">Unassigned</span>}</td>
              <td className="text-nowrap">{formatDate(incident.createdAt)}</td>
              <td>
                <div className="row-actions">
                  <Link
                    className="icon-button"
                    to={`/incidents/${incident._id}`}
                    aria-label={`View ${incident.title}`}
                  >
                    <Eye size={16} />
                  </Link>
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => onEdit(incident)}
                    aria-label={`Edit ${incident.title}`}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-button icon-button--danger"
                    onClick={() => onDelete(incident)}
                    aria-label={`Delete ${incident.title}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
