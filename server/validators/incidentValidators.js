const { body, param, query } = require('express-validator');
const {
  INCIDENT_SEVERITIES,
  INCIDENT_STATUSES,
} = require('../utils/constants');

const incidentId = [param('id').isMongoId().withMessage('Invalid incident id')];

const listIncidents = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('search').optional().trim().isLength({ max: 120 }).withMessage('Search is too long'),
  query('status')
    .optional()
    .isIn(INCIDENT_STATUSES)
    .withMessage(`Status must be one of: ${INCIDENT_STATUSES.join(', ')}`),
  query('severity')
    .optional()
    .isIn(INCIDENT_SEVERITIES)
    .withMessage(`Severity must be one of: ${INCIDENT_SEVERITIES.join(', ')}`),
  query('service').optional().isMongoId().withMessage('Invalid service id'),
];

const createIncident = [
  body('title')
    .exists({ checkFalsy: true })
    .withMessage('Title is required')
    .bail()
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters'),
  body('description')
    .exists({ checkFalsy: true })
    .withMessage('Description is required')
    .bail()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('severity')
    .exists({ checkFalsy: true })
    .withMessage('Severity is required')
    .bail()
    .isIn(INCIDENT_SEVERITIES)
    .withMessage(`Severity must be one of: ${INCIDENT_SEVERITIES.join(', ')}`),
  body('status')
    .optional()
    .isIn(INCIDENT_STATUSES)
    .withMessage(`Status must be one of: ${INCIDENT_STATUSES.join(', ')}`),
  body('service')
    .exists({ checkFalsy: true })
    .withMessage('Affected service is required')
    .bail()
    .isMongoId()
    .withMessage('Invalid service id'),
  body('assignedTo')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 80 })
    .withMessage('Assignee cannot exceed 80 characters'),
  body('resolutionNotes')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Resolution notes cannot exceed 2000 characters'),
];

const updateIncident = [
  ...incidentId,
  body().custom((_value, { req }) => {
    const allowedFields = [
      'title',
      'description',
      'severity',
      'status',
      'service',
      'assignedTo',
      'resolutionNotes',
    ];
    const hasField = allowedFields.some((field) =>
      Object.prototype.hasOwnProperty.call(req.body, field)
    );

    if (!hasField) {
      throw new Error('Provide at least one field to update');
    }
    return true;
  }),
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('severity')
    .optional()
    .isIn(INCIDENT_SEVERITIES)
    .withMessage(`Severity must be one of: ${INCIDENT_SEVERITIES.join(', ')}`),
  body('status')
    .optional()
    .isIn(INCIDENT_STATUSES)
    .withMessage(`Status must be one of: ${INCIDENT_STATUSES.join(', ')}`),
  body('service').optional().isMongoId().withMessage('Invalid service id'),
  body('assignedTo')
    .optional()
    .trim()
    .isLength({ max: 80 })
    .withMessage('Assignee cannot exceed 80 characters'),
  body('resolutionNotes')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Resolution notes cannot exceed 2000 characters'),
];

module.exports = {
  incidentId,
  listIncidents,
  createIncident,
  updateIncident,
};
