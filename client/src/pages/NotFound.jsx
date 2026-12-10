import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import ErrorState from '../components/common/ErrorState';

export default function NotFound() {
  return (
    <div className="page">
      <ErrorState
        title="Page not found"
        message="The page you requested does not exist in OpsPulse."
      />
      <div className="state-block__action state-block__action--centered">
        <Link className="button button--primary button--md" to="/">
          <Compass size={16} /> Back to dashboard
        </Link>
        <Link className="text-link" to="/incidents">
          <ArrowLeft size={14} /> Go to incidents
        </Link>
      </div>
    </div>
  );
}
