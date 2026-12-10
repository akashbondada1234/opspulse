import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Check,
  Plus,
  Search,
  Server,
  ShieldAlert,
  Siren,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Panel from '../components/common/Panel';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import StatCard from '../components/dashboard/StatCard';
import StatusDistributionChart from '../components/dashboard/StatusDistributionChart';
import SeverityChart from '../components/dashboard/SeverityChart';
import ServiceHealthOverview from '../components/dashboard/ServiceHealthOverview';
import RecentIncidents from '../components/dashboard/RecentIncidents';
import RecentDeployments from '../components/dashboard/RecentDeployments';
import useAsyncData from '../hooks/useAsyncData';
import { dashboardApi } from '../services/api';

export default function Dashboard() {
  const loadStats = useCallback(() => dashboardApi.getStats().then((response) => response.data), []);
  const { data, loading, error, reload } = useAsyncData(loadStats);

  const operationalCount =
    data?.serviceHealthDistribution?.find((item) => item.label === 'Operational')?.count ?? 0;
  const resolvedShare =
    data && data.totalIncidents > 0
      ? `${Math.round((data.resolvedIncidents / data.totalIncidents) * 100)}% of all incidents`
      : 'No incidents yet';

  return (
    <div className="page">
      <PageHeader
        eyebrow="Overview"
        title="Operational dashboard"
        description="Live incident, service, and deployment signals from the OpsPulse database."
        actions={
          <Link className="button button--primary button--md" to="/incidents">
            <Plus size={16} /> New incident
          </Link>
        }
      />

      {loading && !data ? (
        <LoadingState label="Loading dashboard statistics…" />
      ) : null}

      {error ? (
        <ErrorState
          title="Dashboard unavailable"
          message={error.message}
          onRetry={reload}
        />
      ) : null}

      {data ? (
        <div className="dashboard">
          <section className="stat-grid" aria-label="Incident and service totals">
            <StatCard
              label="Total incidents"
              value={data.totalIncidents}
              helper="All recorded incidents"
              icon={Siren}
              tone="neutral"
            />
            <StatCard
              label="Open"
              value={data.openIncidents}
              helper="Awaiting triage or action"
              icon={ShieldAlert}
              tone="danger"
            />
            <StatCard
              label="Investigating"
              value={data.investigatingIncidents}
              helper="Actively being worked"
              icon={Search}
              tone="warning"
            />
            <StatCard
              label="Resolved"
              value={data.resolvedIncidents}
              helper={resolvedShare}
              icon={Check}
              tone="success"
            />
            <StatCard
              label="Critical"
              value={data.criticalIncidents}
              helper="Highest severity incidents"
              icon={AlertTriangle}
              tone="critical"
            />
            <StatCard
              label="Services"
              value={data.totalServices}
              helper={`${operationalCount} operational`}
              icon={Server}
              tone="info"
            />
          </section>

          <div className="dashboard__grid dashboard__grid--charts">
            <Panel
              title="Incident status"
              description="Distribution across the incident lifecycle."
              actions={
                <Link className="text-link" to="/incidents">
                  View incidents <ArrowRight size={14} />
                </Link>
              }
            >
              <StatusDistributionChart data={data.incidentStatusDistribution} />
            </Panel>

            <Panel
              title="Severity mix"
              description="How incidents are weighted by impact."
            >
              <SeverityChart data={data.incidentSeverityDistribution} />
            </Panel>
          </div>

          <div className="dashboard__grid dashboard__grid--activity">
            <Panel
              title="Recent incidents"
              description="Latest five incidents by creation time."
              actions={
                <Link className="text-link" to="/incidents">
                  All incidents <ArrowRight size={14} />
                </Link>
              }
            >
              <RecentIncidents incidents={data.recentIncidents} />
            </Panel>

            <Panel
              title="Recent deployments"
              description="Latest five releases by deployment time."
              actions={
                <Link className="text-link" to="/deployments">
                  All deployments <ArrowRight size={14} />
                </Link>
              }
            >
              <RecentDeployments deployments={data.recentDeployments} />
            </Panel>
          </div>

          <Panel
            title="Service health"
            description="Current status of every registered service."
            actions={
              <Link className="text-link" to="/services">
                Manage services <ArrowRight size={14} />
              </Link>
            }
          >
            <ServiceHealthOverview
              data={data.serviceHealthDistribution}
              totalServices={data.totalServices}
            />
          </Panel>

          <p className="dashboard__timestamp">
            <Activity size={14} aria-hidden="true" /> Statistics generated{' '}
            {new Date(data.generatedAt).toLocaleString('en-GB')}
          </p>
        </div>
      ) : null}
    </div>
  );
}
