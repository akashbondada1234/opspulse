const Incident = require('../models/Incident');
const Service = require('../models/Service');
const Deployment = require('../models/Deployment');
const asyncHandler = require('../utils/asyncHandler');
const {
  INCIDENT_SEVERITIES,
  INCIDENT_STATUSES,
  SERVICE_HEALTH_STATUSES,
} = require('../utils/constants');

const countByField = async (Model, field, values) => {
  const rows = await Model.aggregate([{ $group: { _id: `$${field}`, count: { $sum: 1 } } }]);
  const counts = new Map(rows.map((row) => [row._id, row.count]));

  return values.map((value) => ({ label: value, count: counts.get(value) || 0 }));
};

const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalIncidents,
    openIncidents,
    investigatingIncidents,
    resolvedIncidents,
    criticalIncidents,
    totalServices,
    incidentStatusDistribution,
    incidentSeverityDistribution,
    serviceHealthDistribution,
    recentIncidents,
    recentDeployments,
  ] = await Promise.all([
    Incident.countDocuments(),
    Incident.countDocuments({ status: 'Open' }),
    Incident.countDocuments({ status: 'Investigating' }),
    Incident.countDocuments({ status: 'Resolved' }),
    Incident.countDocuments({ severity: 'Critical' }),
    Service.countDocuments(),
    countByField(Incident, 'status', INCIDENT_STATUSES),
    countByField(Incident, 'severity', INCIDENT_SEVERITIES),
    countByField(Service, 'healthStatus', SERVICE_HEALTH_STATUSES),
    Incident.find()
      .populate({ path: 'service', select: 'name environment healthStatus' })
      .sort({ createdAt: -1, _id: -1 })
      .limit(5),
    Deployment.find()
      .populate({ path: 'service', select: 'name environment healthStatus' })
      .sort({ deployedAt: -1, _id: -1 })
      .limit(5),
  ]);

  res.json({
    success: true,
    data: {
      totalIncidents,
      openIncidents,
      investigatingIncidents,
      resolvedIncidents,
      criticalIncidents,
      totalServices,
      incidentStatusDistribution,
      incidentSeverityDistribution,
      serviceHealthDistribution,
      recentIncidents,
      recentDeployments,
      generatedAt: new Date().toISOString(),
    },
  });
});

module.exports = { getDashboardStats };
