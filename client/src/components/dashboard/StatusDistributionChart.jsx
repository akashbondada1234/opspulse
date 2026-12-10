import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const statusColors = {
  Open: '#dc2626',
  Investigating: '#d97706',
  Resolved: '#059669',
};

export default function StatusDistributionChart({ data }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  if (total === 0) {
    return <p className="chart-empty">No incident data yet. Status distribution appears once incidents are recorded.</p>;
  }

  return (
    <div className="status-chart">
      <div className="status-chart__graph">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="label"
              innerRadius={58}
              outerRadius={84}
              paddingAngle={3}
              strokeWidth={0}
              isAnimationActive={false}
            >
              {data.map((item) => (
                <Cell key={item.label} fill={statusColors[item.label] || '#94a3b8'} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [`${value} incidents`, name]}
              contentStyle={{ borderRadius: 10, borderColor: '#e2e8f0', fontSize: 13 }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="status-chart__center" aria-hidden="true">
          <span className="status-chart__total">{total}</span>
          <span className="status-chart__total-label">incidents</span>
        </div>
      </div>

      <ul className="chart-legend">
        {data.map((item) => (
          <li key={item.label}>
            <span
              className="chart-legend__swatch"
              style={{ background: statusColors[item.label] || '#94a3b8' }}
              aria-hidden="true"
            />
            <span className="chart-legend__label">{item.label}</span>
            <span className="chart-legend__value">
              {item.count}
              <span className="chart-legend__percent">
                {total ? ` · ${Math.round((item.count / total) * 100)}%` : ''}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
