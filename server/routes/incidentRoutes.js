const express = require('express');
const validateRequest = require('../middleware/validateRequest');
const {
  incidentId,
  listIncidents,
  createIncident,
  updateIncident,
} = require('../validators/incidentValidators');
const {
  listIncidents: getIncidents,
  getIncidentById,
  createIncident: addIncident,
  updateIncident: editIncident,
  deleteIncident,
} = require('../controllers/incidentController');

const router = express.Router();

router
  .route('/')
  .get(listIncidents, validateRequest, getIncidents)
  .post(createIncident, validateRequest, addIncident);

router
  .route('/:id')
  .get(incidentId, validateRequest, getIncidentById)
  .put(updateIncident, validateRequest, editIncident)
  .delete(incidentId, validateRequest, deleteIncident);

module.exports = router;
