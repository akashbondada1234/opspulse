import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const severityColors = {
  Critical: '#dc2626',
  High: '#ea580c',
  Medium: '#ca8a04',
  Low: '#0f766e',
};

export default function SeverityChart({ data }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  if (total === 0) {
    return <p className="chart-empty">No severity data yet. Severity counts appear once incidents are recorded.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, bottom: 4, left: 4 }}>
        <CartesianGrid horizontal={false} stroke="#eef2f7" />
        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
        <YAxis
          type="category"
          dataKey="label"
          width={72}
          tick={{ fontSize: 12, fill: '#475569' }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          formatter={(value) => [`${value} incidents`, 'Count']}
          contentStyle={{ borderRadius: 10, borderColor: '#e2e8f0', fontSize: 13 }}
          cursor={{ fill: '#f8fafc' }}
        />
        <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={20} isAnimationActive={false}>
          {data.map((item) => (
            <Cell key={item.label} fill={severityColors[item.label] || '#94a3b8'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
