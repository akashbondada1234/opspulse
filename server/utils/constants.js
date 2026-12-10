const INCIDENT_SEVERITIES = Object.freeze(['Critical', 'High', 'Medium', 'Low']);

const INCIDENT_STATUSES = Object.freeze(['Open', 'Investigating', 'Resolved']);

const SERVICE_ENVIRONMENTS = Object.freeze(['Development', 'Staging', 'Production']);

const SERVICE_HEALTH_STATUSES = Object.freeze([
  'Operational',
  'Degraded',
  'Down',
  'Maintenance',
]);

const DEPLOYMENT_STATUSES = Object.freeze([
  'Successful',
  'Failed',
  'In Progress',
  'Rolled Back',
]);

module.exports = {
  INCIDENT_SEVERITIES,
  INCIDENT_STATUSES,
  SERVICE_ENVIRONMENTS,
  SERVICE_HEALTH_STATUSES,
  DEPLOYMENT_STATUSES,
};
