const Deployment = require('../models/Deployment');
const Service = require('../models/Service');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const pick = require('../utils/pick');
const {
  buildSearchFilter,
  getPagination,
  getPaginationMeta,
} = require('../utils/pagination');

const deploymentFields = [
  'service',
  'version',
  'environment',
  'status',
  'releaseNotes',
  'deployedAt',
];

const populateService = { path: 'service', select: 'name environment healthStatus' };

const ensureServiceExists = async (serviceId) => {
  const serviceExists = await Service.exists({ _id: serviceId });
  if (!serviceExists) {
    throw new HttpError(400, 'Service does not exist');
  }
};

const listDeployments = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  const searchFilter = buildSearchFilter(req.query.search);

  if (searchFilter) {
    filter.$or = [{ version: searchFilter }, { releaseNotes: searchFilter }];
  }
  if (req.query.service) filter.service = req.query.service;
  if (req.query.environment) filter.environment = req.query.environment;
  if (req.query.status) filter.status = req.query.status;

  const [deployments, total] = await Promise.all([
    Deployment.find(filter)
      .populate(populateService)
      .sort({ deployedAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit),
    Deployment.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: deployments,
    pagination: getPaginationMeta(total, page, limit),
  });
});

const getDeploymentById = asyncHandler(async (req, res) => {
  const deployment = await Deployment.findById(req.params.id).populate(populateService);

  if (!deployment) {
    throw new HttpError(404, 'Deployment not found');
  }

  res.json({ success: true, data: deployment });
});

const createDeployment = asyncHandler(async (req, res) => {
  const data = pick(req.body, deploymentFields);
  await ensureServiceExists(data.service);

  const deployment = await Deployment.create(data);
  await deployment.populate(populateService);

  res.status(201).json({
    success: true,
    data: deployment,
    message: 'Deployment recorded successfully',
  });
});

const updateDeployment = asyncHandler(async (req, res) => {
  const deployment = await Deployment.findById(req.params.id);

  if (!deployment) {
    throw new HttpError(404, 'Deployment not found');
  }

  const data = pick(req.body, deploymentFields);
  if (data.service) {
    await ensureServiceExists(data.service);
  }

  Object.assign(deployment, data);
  await deployment.save();
  await deployment.populate(populateService);

  res.json({
    success: true,
    data: deployment,
    message: 'Deployment updated successfully',
  });
});

const deleteDeployment = asyncHandler(async (req, res) => {
  const deployment = await Deployment.findById(req.params.id);

  if (!deployment) {
    throw new HttpError(404, 'Deployment not found');
  }

  await deployment.deleteOne();
  res.json({ success: true, message: 'Deployment deleted successfully' });
});

module.exports = {
  listDeployments,
  getDeploymentById,
  createDeployment,
  updateDeployment,
  deleteDeployment,
};
