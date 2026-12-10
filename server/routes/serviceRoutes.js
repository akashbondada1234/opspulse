const express = require('express');
const validateRequest = require('../middleware/validateRequest');
const {
  serviceId,
  listServices,
  createService,
  updateService,
} = require('../validators/serviceValidators');
const {
  listServices: getServices,
  getServiceById,
  createService: addService,
  updateService: editService,
  deleteService,
} = require('../controllers/serviceController');

const router = express.Router();

router
  .route('/')
  .get(listServices, validateRequest, getServices)
  .post(createService, validateRequest, addService);

router
  .route('/:id')
  .get(serviceId, validateRequest, getServiceById)
  .put(updateService, validateRequest, editService)
  .delete(serviceId, validateRequest, deleteService);

module.exports = router;
