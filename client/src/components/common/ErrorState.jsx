import { AlertCircle, RefreshCw } from 'lucide-react';
import Button from './Button';

export default function ErrorState({
  title = 'Unable to load this page',
  message = 'The OpsPulse API did not respond as expected.',
  onRetry,
}) {
  return (
    <div className="state-block state-block--error" role="alert">
      <span className="state-block__icon" aria-hidden="true">
        <AlertCircle size={22} />
      </span>
      <h3 className="state-block__title">{title}</h3>
      <p className="state-block__description">{message}</p>
      {onRetry ? (
        <div className="state-block__action">
          <Button variant="secondary" onClick={onRetry}>
            <RefreshCw size={15} /> Try again
          </Button>
        </div>
      ) : null}
    </div>
  );
}
