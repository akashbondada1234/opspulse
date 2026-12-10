import Badge from '../common/Badge';

const healthAccent = {
  Operational: '#059669',
  Degraded: '#d97706',
  Down: '#dc2626',
  Maintenance: '#64748b',
};

export default function ServiceHealthOverview({ data, totalServices }) {
  if (!data || data.length === 0) {
    return <p className="chart-empty">No services registered yet.</p>;
  }

  return (
    <ul className="health-list">
      {data.map((item) => {
        const share = totalServices ? Math.round((item.count / totalServices) * 100) : 0;

        return (
          <li className="health-list__item" key={item.label}>
            <div className="health-list__row">
              <Badge kind="health" value={item.label} />
              <span className="health-list__count">
                {item.count} <span className="text-muted">of {totalServices}</span>
              </span>
            </div>
            <div className="health-list__bar" aria-hidden="true">
              <span
                style={{
                  width: `${share}%`,
                  background: healthAccent[item.label] || '#94a3b8',
                }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
