const Incident = require('../models/Incident');
const Service = require('../models/Service');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const pick = require('../utils/pick');
const {
  buildSearchFilter,
  getPagination,
  getPaginationMeta,
} = require('../utils/pagination');

const incidentFields = [
  'title',
  'description',
  'severity',
  'status',
  'service',
  'assignedTo',
  'resolutionNotes',
];

const populateService = { path: 'service', select: 'name environment healthStatus' };

const ensureServiceExists = async (serviceId) => {
  const serviceExists = await Service.exists({ _id: serviceId });
  if (!serviceExists) {
    throw new HttpError(400, 'Affected service does not exist');
  }
};

const listIncidents = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  const searchFilter = buildSearchFilter(req.query.search);

  if (searchFilter) filter.title = searchFilter;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.severity) filter.severity = req.query.severity;
  if (req.query.service) filter.service = req.query.service;

  const [incidents, total] = await Promise.all([
    Incident.find(filter)
      .populate(populateService)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit),
    Incident.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: incidents,
    pagination: getPaginationMeta(total, page, limit),
  });
});

const getIncidentById = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id).populate(populateService);

  if (!incident) {
    throw new HttpError(404, 'Incident not found');
  }

  res.json({ success: true, data: incident });
});

const createIncident = asyncHandler(async (req, res) => {
  const data = pick(req.body, incidentFields);
  await ensureServiceExists(data.service);

  const incident = await Incident.create(data);
  await incident.populate(populateService);

  res.status(201).json({
    success: true,
    data: incident,
    message: 'Incident created successfully',
  });
});

const updateIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);

  if (!incident) {
    throw new HttpError(404, 'Incident not found');
  }

  const data = pick(req.body, incidentFields);
  if (data.service) {
    await ensureServiceExists(data.service);
  }

  Object.assign(incident, data);
  await incident.save();
  await incident.populate(populateService);

  res.json({
    success: true,
    data: incident,
    message: 'Incident updated successfully',
  });
});

const deleteIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);

  if (!incident) {
    throw new HttpError(404, 'Incident not found');
  }

  await incident.deleteOne();
  res.json({ success: true, message: 'Incident deleted successfully' });
});

module.exports = {
  listIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
};
