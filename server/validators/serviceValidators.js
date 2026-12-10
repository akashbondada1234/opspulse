const { body, param, query } = require('express-validator');
const {
  SERVICE_ENVIRONMENTS,
  SERVICE_HEALTH_STATUSES,
} = require('../utils/constants');

const serviceId = [param('id').isMongoId().withMessage('Invalid service id')];

const listServices = [
  query('search').optional().trim().isLength({ max: 80 }).withMessage('Search is too long'),
  query('environment')
    .optional()
    .isIn(SERVICE_ENVIRONMENTS)
    .withMessage(`Environment must be one of: ${SERVICE_ENVIRONMENTS.join(', ')}`),
  query('healthStatus')
    .optional()
    .isIn(SERVICE_HEALTH_STATUSES)
    .withMessage(`Health status must be one of: ${SERVICE_HEALTH_STATUSES.join(', ')}`),
];

const createService = [
  body('name')
    .exists({ checkFalsy: true })
    .withMessage('Service name is required')
    .bail()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Service name must be between 2 and 80 characters'),
  body('description')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('environment')
    .optional()
    .isIn(SERVICE_ENVIRONMENTS)
    .withMessage(`Environment must be one of: ${SERVICE_ENVIRONMENTS.join(', ')}`),
  body('healthStatus')
    .optional()
    .isIn(SERVICE_HEALTH_STATUSES)
    .withMessage(`Health status must be one of: ${SERVICE_HEALTH_STATUSES.join(', ')}`),
];

const updateService = [
  ...serviceId,
  body().custom((_value, { req }) => {
    const allowedFields = ['name', 'description', 'environment', 'healthStatus'];
    const hasField = allowedFields.some((field) =>
      Object.prototype.hasOwnProperty.call(req.body, field)
    );

    if (!hasField) {
      throw new Error('Provide at least one field to update');
    }
    return true;
  }),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Service name must be between 2 and 80 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('environment')
    .optional()
    .isIn(SERVICE_ENVIRONMENTS)
    .withMessage(`Environment must be one of: ${SERVICE_ENVIRONMENTS.join(', ')}`),
  body('healthStatus')
    .optional()
    .isIn(SERVICE_HEALTH_STATUSES)
    .withMessage(`Health status must be one of: ${SERVICE_HEALTH_STATUSES.join(', ')}`),
];

module.exports = {
  serviceId,
  listServices,
  createService,
  updateService,
};
