import { ChevronLeft, ChevronRight } from 'lucide-react';
import { pluralize } from '../../utils/format';

export default function Pagination({ pagination, onPageChange, itemLabel = 'records' }) {
  if (!pagination) return null;

  const { page, totalPages, total } = pagination;

  if (total === 0) return null;

  return (
    <div className="pagination">
      <p className="pagination__summary">
        Page {page} of {Math.max(totalPages, 1)} · {pluralize(total, itemLabel.replace(/s$/, ''), itemLabel)}
      </p>
      <div className="pagination__controls">
        <button
          type="button"
          className="button button--secondary button--sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          <ChevronLeft size={15} /> Previous
        </button>
        <button
          type="button"
          className="button button--secondary button--sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
        >
          Next <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}
