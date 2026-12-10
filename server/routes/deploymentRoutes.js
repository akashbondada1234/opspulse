const express = require('express');
const validateRequest = require('../middleware/validateRequest');
const {
  deploymentId,
  listDeployments,
  createDeployment,
  updateDeployment,
} = require('../validators/deploymentValidators');
const {
  listDeployments: getDeployments,
  getDeploymentById,
  createDeployment: addDeployment,
  updateDeployment: editDeployment,
  deleteDeployment,
} = require('../controllers/deploymentController');

const router = express.Router();

router
  .route('/')
  .get(listDeployments, validateRequest, getDeployments)
  .post(createDeployment, validateRequest, addDeployment);

router
  .route('/:id')
  .get(deploymentId, validateRequest, getDeploymentById)
  .put(updateDeployment, validateRequest, editDeployment)
  .delete(deploymentId, validateRequest, deleteDeployment);

module.exports = router;
