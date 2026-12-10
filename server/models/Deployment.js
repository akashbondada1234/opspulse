const mongoose = require('mongoose');
const {
  DEPLOYMENT_STATUSES,
  SERVICE_ENVIRONMENTS,
} = require('../utils/constants');

const deploymentSchema = new mongoose.Schema(
  {
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Service is required'],
      index: true,
    },
    version: {
      type: String,
      required: [true, 'Version is required'],
      trim: true,
      maxlength: [50, 'Version cannot exceed 50 characters'],
    },
    environment: {
      type: String,
      required: [true, 'Environment is required'],
      enum: {
        values: SERVICE_ENVIRONMENTS,
        message: `Environment must be one of: ${SERVICE_ENVIRONMENTS.join(', ')}`,
      },
      index: true,
    },
    status: {
      type: String,
      required: [true, 'Deployment status is required'],
      enum: {
        values: DEPLOYMENT_STATUSES,
        message: `Status must be one of: ${DEPLOYMENT_STATUSES.join(', ')}`,
      },
      index: true,
    },
    releaseNotes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Release notes cannot exceed 2000 characters'],
      default: '',
    },
    deployedAt: {
      type: Date,
      required: [true, 'Deployment date is required'],
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

deploymentSchema.index({ service: 1, deployedAt: -1 });
deploymentSchema.index({ status: 1, deployedAt: -1 });

module.exports = mongoose.model('Deployment', deploymentSchema);
