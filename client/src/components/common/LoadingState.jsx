export default function LoadingState({ label = 'Loading…', rows = 0 }) {
  if (rows > 0) {
    return (
      <div className="table-skeleton" role="status" aria-live="polite">
        <span className="sr-only">{label}</span>
        {Array.from({ length: rows }).map((_, index) => (
          <div className="table-skeleton__row" key={index}>
            <span />
            <span />
            <span />
            <span />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="state-block" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <p className="state-block__description">{label}</p>
    </div>
  );
}
