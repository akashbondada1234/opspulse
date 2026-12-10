const Service = require('../models/Service');
const Incident = require('../models/Incident');
const Deployment = require('../models/Deployment');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const pick = require('../utils/pick');
const { buildSearchFilter } = require('../utils/pagination');

const nameCollation = { locale: 'en', strength: 2 };
const serviceFields = ['name', 'description', 'environment', 'healthStatus'];

const listServices = asyncHandler(async (req, res) => {
  const filter = {};
  const searchFilter = buildSearchFilter(req.query.search);

  if (searchFilter) filter.name = searchFilter;
  if (req.query.environment) filter.environment = req.query.environment;
  if (req.query.healthStatus) filter.healthStatus = req.query.healthStatus;

  const services = await Service.find(filter).sort({ name: 1 });

  res.json({
    success: true,
    data: services,
    meta: { total: services.length },
  });
});

const getServiceById = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);

  if (!service) {
    throw new HttpError(404, 'Service not found');
  }

  res.json({ success: true, data: service });
});

const ensureUniqueName = async (name, excludedId) => {
  const filter = { name };
  if (excludedId) filter._id = { $ne: excludedId };

  const duplicate = await Service.findOne(filter).collation(nameCollation);
  if (duplicate) {
    throw new HttpError(409, 'A service with that name already exists');
  }
};

const createService = asyncHandler(async (req, res) => {
  const data = pick(req.body, serviceFields);
  await ensureUniqueName(data.name);

  const service = await Service.create(data);

  res.status(201).json({
    success: true,
    data: service,
    message: 'Service created successfully',
  });
});

const updateService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);

  if (!service) {
    throw new HttpError(404, 'Service not found');
  }

  const data = pick(req.body, serviceFields);
  if (data.name) {
    await ensureUniqueName(data.name, service._id);
  }

  Object.assign(service, data);
  await service.save();

  res.json({
    success: true,
    data: service,
    message: 'Service updated successfully',
  });
});

const deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);

  if (!service) {
    throw new HttpError(404, 'Service not found');
  }

  const [incidentCount, deploymentCount] = await Promise.all([
    Incident.countDocuments({ service: service._id }),
    Deployment.countDocuments({ service: service._id }),
  ]);

  if (incidentCount > 0 || deploymentCount > 0) {
    throw new HttpError(
      409,
      `Service cannot be deleted while it is referenced by ${incidentCount} incident(s) and ${deploymentCount} deployment(s)`
    );
  }

  await service.deleteOne();
  res.json({ success: true, message: 'Service deleted successfully' });
});

module.exports = {
  listServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
};
