import { Link } from 'react-router-dom';
import { ArrowRight, Rocket } from 'lucide-react';
import Badge from '../common/Badge';
import EmptyState from '../common/EmptyState';
import { formatRelativeTime } from '../../utils/format';

export default function RecentDeployments({ deployments }) {
  if (!deployments || deployments.length === 0) {
    return (
      <EmptyState
        icon={<Rocket size={20} />}
        title="No deployments recorded"
        description="Deployment history appears here once releases are logged."
        action={
          <Link className="text-link" to="/deployments">
            Go to deployments <ArrowRight size={14} />
          </Link>
        }
      />
    );
  }

  return (
    <ul className="activity-list">
      {deployments.map((deployment) => (
        <li className="activity-list__item" key={deployment._id}>
          <div className="activity-list__main">
            <p className="activity-list__title">
              {deployment.service?.name || 'Service removed'}{' '}
              <span className="mono activity-list__version">{deployment.version}</span>
            </p>
            <p className="activity-list__meta">
              {deployment.environment} · {formatRelativeTime(deployment.deployedAt)}
            </p>
          </div>
          <div className="activity-list__badges">
            <Badge kind="deploymentStatus" value={deployment.status} />
          </div>
        </li>
      ))}
    </ul>
  );
}
