const mongoose = require('mongoose');
const { INCIDENT_SEVERITIES, INCIDENT_STATUSES } = require('../utils/constants');

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Incident title is required'],
      trim: true,
      minlength: [3, 'Incident title must be at least 3 characters'],
      maxlength: [120, 'Incident title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Incident description is required'],
      trim: true,
      minlength: [10, 'Incident description must be at least 10 characters'],
      maxlength: [2000, 'Incident description cannot exceed 2000 characters'],
    },
    severity: {
      type: String,
      required: [true, 'Severity is required'],
      enum: {
        values: INCIDENT_SEVERITIES,
        message: `Severity must be one of: ${INCIDENT_SEVERITIES.join(', ')}`,
      },
      index: true,
    },
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: {
        values: INCIDENT_STATUSES,
        message: `Status must be one of: ${INCIDENT_STATUSES.join(', ')}`,
      },
      default: 'Open',
      index: true,
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Affected service is required'],
      index: true,
    },
    assignedTo: {
      type: String,
      trim: true,
      maxlength: [80, 'Assignee cannot exceed 80 characters'],
      default: '',
    },
    resolutionNotes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Resolution notes cannot exceed 2000 characters'],
      default: '',
    },
  },
  { timestamps: true }
);

incidentSchema.index({ createdAt: -1 });
incidentSchema.index({ status: 1, severity: 1 });
incidentSchema.index({ service: 1, createdAt: -1 });

module.exports = mongoose.model('Incident', incidentSchema);
