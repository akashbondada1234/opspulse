const mongoose = require('mongoose');
const {
  SERVICE_ENVIRONMENTS,
  SERVICE_HEALTH_STATUSES,
} = require('../utils/constants');

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      minlength: [2, 'Service name must be at least 2 characters'],
      maxlength: [80, 'Service name cannot exceed 80 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    environment: {
      type: String,
      required: [true, 'Environment is required'],
      enum: {
        values: SERVICE_ENVIRONMENTS,
        message: `Environment must be one of: ${SERVICE_ENVIRONMENTS.join(', ')}`,
      },
      default: 'Production',
      index: true,
    },
    healthStatus: {
      type: String,
      required: [true, 'Health status is required'],
      enum: {
        values: SERVICE_HEALTH_STATUSES,
        message: `Health status must be one of: ${SERVICE_HEALTH_STATUSES.join(', ')}`,
      },
      default: 'Operational',
      index: true,
    },
  },
  { timestamps: true }
);

serviceSchema.index(
  { name: 1 },
  { unique: true, collation: { locale: 'en', strength: 2 } }
);

module.exports = mongoose.model('Service', serviceSchema);
