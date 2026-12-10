const toneMaps = {
  severity: {
    critical: 'critical',
    high: 'warning',
    medium: 'caution',
    low: 'info',
  },
  incidentStatus: {
    open: 'critical',
    investigating: 'warning',
    resolved: 'success',
  },
  health: {
    operational: 'success',
    degraded: 'warning',
    down: 'critical',
    maintenance: 'neutral',
  },
  deploymentStatus: {
    successful: 'success',
    failed: 'critical',
    'in progress': 'info',
    'rolled back': 'neutral',
  },
};

export default function Badge({ kind, value }) {
  if (!value) return <span className="badge badge--neutral">Unknown</span>;

  const tone = toneMaps[kind]?.[String(value).toLowerCase()] || 'neutral';

  return (
    <span className={`badge badge--${tone}`}>
      <span className="badge__dot" aria-hidden="true" />
      {value}
    </span>
  );
}
