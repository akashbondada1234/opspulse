import { Pencil, Trash2 } from 'lucide-react';
import Badge from '../common/Badge';
import { formatDate, truncate } from '../../utils/format';

export default function ServiceTable({ services, onEdit, onDelete }) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Service</th>
            <th scope="col">Environment</th>
            <th scope="col">Health</th>
            <th scope="col">Created</th>
            <th scope="col" className="data-table__actions-heading">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {services.map((service) => (
            <tr key={service._id}>
              <td>
                <span className="data-table__primary">{service.name}</span>
                <p className="data-table__secondary">
                  {service.description ? truncate(service.description, 80) : 'No description'}
                </p>
              </td>
              <td>
                <span className="chip">{service.environment}</span>
              </td>
              <td>
                <Badge kind="health" value={service.healthStatus} />
              </td>
              <td className="text-nowrap">{formatDate(service.createdAt)}</td>
              <td>
                <div className="row-actions">
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => onEdit(service)}
                    aria-label={`Edit ${service.name}`}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-button icon-button--danger"
                    onClick={() => onDelete(service)}
                    aria-label={`Delete ${service.name}`}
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
