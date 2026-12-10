const { body, param, query } = require('express-validator');
const {
  DEPLOYMENT_STATUSES,
  SERVICE_ENVIRONMENTS,
} = require('../utils/constants');

const deploymentId = [param('id').isMongoId().withMessage('Invalid deployment id')];

const listDeployments = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('search').optional().trim().isLength({ max: 100 }).withMessage('Search is too long'),
  query('service').optional().isMongoId().withMessage('Invalid service id'),
  query('environment')
    .optional()
    .isIn(SERVICE_ENVIRONMENTS)
    .withMessage(`Environment must be one of: ${SERVICE_ENVIRONMENTS.join(', ')}`),
  query('status')
    .optional()
    .isIn(DEPLOYMENT_STATUSES)
    .withMessage(`Status must be one of: ${DEPLOYMENT_STATUSES.join(', ')}`),
];

const deploymentFields = [
  body('service').exists({ checkFalsy: true }).withMessage('Service is required').bail().isMongoId().withMessage('Invalid service id'),
  body('version')
    .exists({ checkFalsy: true })
    .withMessage('Version is required')
    .bail()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Version cannot exceed 50 characters'),
  body('environment')
    .exists({ checkFalsy: true })
    .withMessage('Environment is required')
    .bail()
    .isIn(SERVICE_ENVIRONMENTS)
    .withMessage(`Environment must be one of: ${SERVICE_ENVIRONMENTS.join(', ')}`),
  body('status')
    .exists({ checkFalsy: true })
    .withMessage('Deployment status is required')
    .bail()
    .isIn(DEPLOYMENT_STATUSES)
    .withMessage(`Status must be one of: ${DEPLOYMENT_STATUSES.join(', ')}`),
  body('releaseNotes')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Release notes cannot exceed 2000 characters'),
  body('deployedAt')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Deployment date must be a valid ISO 8601 date')
    .toDate(),
];

const createDeployment = deploymentFields;

const updateDeployment = [
  ...deploymentId,
  body().custom((_value, { req }) => {
    const allowedFields = [
      'service',
      'version',
      'environment',
      'status',
      'releaseNotes',
      'deployedAt',
    ];
    const hasField = allowedFields.some((field) =>
      Object.prototype.hasOwnProperty.call(req.body, field)
    );

    if (!hasField) {
      throw new Error('Provide at least one field to update');
    }
    return true;
  }),
  body('service').optional().isMongoId().withMessage('Invalid service id'),
  body('version')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Version must be between 1 and 50 characters'),
  body('environment')
    .optional()
    .isIn(SERVICE_ENVIRONMENTS)
    .withMessage(`Environment must be one of: ${SERVICE_ENVIRONMENTS.join(', ')}`),
  body('status')
    .optional()
    .isIn(DEPLOYMENT_STATUSES)
    .withMessage(`Status must be one of: ${DEPLOYMENT_STATUSES.join(', ')}`),
  body('releaseNotes')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Release notes cannot exceed 2000 characters'),
  body('deployedAt')
    .optional()
    .isISO8601()
    .withMessage('Deployment date must be a valid ISO 8601 date')
    .toDate(),
];

module.exports = {
  deploymentId,
  listDeployments,
  createDeployment,
  updateDeployment,
};
