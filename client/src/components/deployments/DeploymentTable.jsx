import { Pencil, Trash2 } from 'lucide-react';
import Badge from '../common/Badge';
import { formatDateTime, truncate } from '../../utils/format';

export default function DeploymentTable({ deployments, onEdit, onDelete }) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Service</th>
            <th scope="col">Version</th>
            <th scope="col">Environment</th>
            <th scope="col">Status</th>
            <th scope="col">Deployed at</th>
            <th scope="col">Release notes</th>
            <th scope="col" className="data-table__actions-heading">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {deployments.map((deployment) => (
            <tr key={deployment._id}>
              <td>
                <span className="data-table__primary">
                  {deployment.service?.name || 'Service removed'}
                </span>
                {deployment.service?.environment ? (
                  <p className="data-table__secondary">{deployment.service.environment}</p>
                ) : null}
              </td>
              <td className="text-nowrap">
                <span className="mono">{deployment.version}</span>
              </td>
              <td>
                <span className="chip">{deployment.environment}</span>
              </td>
              <td>
                <Badge kind="deploymentStatus" value={deployment.status} />
              </td>
              <td className="text-nowrap">{formatDateTime(deployment.deployedAt)}</td>
              <td>
                {deployment.releaseNotes ? (
                  <span title={deployment.releaseNotes}>
                    {truncate(deployment.releaseNotes, 60)}
                  </span>
                ) : (
                  <span className="text-muted">No notes</span>
                )}
              </td>
              <td>
                <div className="row-actions">
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => onEdit(deployment)}
                    aria-label={`Edit deployment ${deployment.version}`}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-button icon-button--danger"
                    onClick={() => onDelete(deployment)}
                    aria-label={`Delete deployment ${deployment.version}`}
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
