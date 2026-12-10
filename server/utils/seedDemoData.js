const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Service = require('../models/Service');
const Incident = require('../models/Incident');
const Deployment = require('../models/Deployment');

const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

const services = [
  {
    name: 'Payments API',
    description: 'Processes card payments, refunds, and payment status webhooks.',
    environment: 'Production',
    healthStatus: 'Operational',
  },
  {
    name: 'Customer Portal',
    description: 'Customer-facing dashboard for account and billing management.',
    environment: 'Production',
    healthStatus: 'Degraded',
  },
  {
    name: 'Authentication Service',
    description: 'Issues and validates customer and staff access tokens.',
    environment: 'Production',
    healthStatus: 'Down',
  },
  {
    name: 'Notification Worker',
    description: 'Delivers transactional email and in-app notifications.',
    environment: 'Staging',
    healthStatus: 'Operational',
  },
  {
    name: 'Reporting Database',
    description: 'Analytical data store used by internal reporting dashboards.',
    environment: 'Development',
    healthStatus: 'Maintenance',
  },
];

const incidents = [
  {
    title: 'Elevated checkout latency',
    description:
      'Checkout requests are completing slowly for production customers, with p95 latency above the alert threshold.',
    severity: 'Critical',
    status: 'Investigating',
    service: 'Payments API',
    assignedTo: 'Payments Team',
  },
  {
    title: 'Authentication failures on login',
    description:
      'A subset of customers cannot sign in because token validation is failing against the authentication service.',
    severity: 'Critical',
    status: 'Open',
    service: 'Authentication Service',
    assignedTo: 'Identity Team',
  },
  {
    title: 'Customer portal slow after release',
    description:
      'Portal page loads regressed after the latest frontend release. Static assets are loading but API calls are delayed.',
    severity: 'High',
    status: 'Open',
    service: 'Customer Portal',
    assignedTo: 'Web Platform',
  },
  {
    title: 'Delayed email notifications',
    description:
      'Transactional emails are delayed by more than fifteen minutes during periods of high queue depth.',
    severity: 'Medium',
    status: 'Investigating',
    service: 'Notification Worker',
    assignedTo: 'Messaging Team',
  },
  {
    title: 'Nightly report generation failed',
    description:
      'The nightly revenue report did not generate because the reporting database maintenance window overran.',
    severity: 'Low',
    status: 'Resolved',
    service: 'Reporting Database',
    assignedTo: 'Data Team',
    resolutionNotes: 'Maintenance completed and the report was regenerated manually.',
  },
  {
    title: 'Intermittent 502 responses on payments',
    description:
      'A small percentage of payment requests returned 502 responses while an unhealthy instance remained in rotation.',
    severity: 'High',
    status: 'Resolved',
    service: 'Payments API',
    assignedTo: 'SRE',
    resolutionNotes: 'Removed the unhealthy instance and tightened the readiness probe.',
  },
];

const deployments = [
  {
    service: 'Payments API',
    version: 'v2.8.1',
    environment: 'Production',
    status: 'Successful',
    releaseNotes: 'Improved retry handling for processor timeouts.',
    deployedAt: daysAgo(1),
  },
  {
    service: 'Authentication Service',
    version: 'v4.2.0',
    environment: 'Production',
    status: 'Failed',
    releaseNotes: 'Token cache configuration change failed health checks.',
    deployedAt: daysAgo(1.5),
  },
  {
    service: 'Customer Portal',
    version: 'v1.19.0',
    environment: 'Staging',
    status: 'In Progress',
    releaseNotes: 'Billing summary redesign and accessibility fixes.',
    deployedAt: daysAgo(0.2),
  },
  {
    service: 'Notification Worker',
    version: 'v3.1.0',
    environment: 'Staging',
    status: 'Successful',
    releaseNotes: 'Batch email delivery and queue retry improvements.',
    deployedAt: daysAgo(2),
  },
  {
    service: 'Reporting Database',
    version: 'v0.9.4',
    environment: 'Development',
    status: 'Rolled Back',
    releaseNotes: 'Index migration caused slower report queries.',
    deployedAt: daysAgo(3),
  },
  {
    service: 'Payments API',
    version: 'v2.8.0',
    environment: 'Production',
    status: 'Successful',
    releaseNotes: 'Added processor status reconciliation job.',
    deployedAt: daysAgo(7),
  },
];

const seed = async () => {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Demo seeding is disabled when NODE_ENV=production');
  }

  await connectDB();

  const shouldReset = process.argv.includes('--reset');
  const existingRecords = await Promise.all([
    Service.countDocuments(),
    Incident.countDocuments(),
    Deployment.countDocuments(),
  ]);

  if (existingRecords.some((count) => count > 0) && !shouldReset) {
    console.log(
      'Database already contains OpsPulse data. Re-run with "npm run seed -- --reset" to replace it.'
    );
    return;
  }

  if (shouldReset) {
    await Promise.all([
      Incident.deleteMany({}),
      Deployment.deleteMany({}),
      Service.deleteMany({}),
    ]);
    console.log('Existing OpsPulse data removed.');
  }

  const createdServices = await Service.insertMany(services);
  const servicesByName = new Map(createdServices.map((service) => [service.name, service._id]));

  await Incident.insertMany(
    incidents.map((incident) => ({
      ...incident,
      service: servicesByName.get(incident.service),
    }))
  );

  await Deployment.insertMany(
    deployments.map((deployment) => ({
      ...deployment,
      service: servicesByName.get(deployment.service),
    }))
  );

  console.log(
    `Demo data seeded: ${createdServices.length} services, ${incidents.length} incidents, ${deployments.length} deployments.`
  );
};

seed()
  .catch((error) => {
    console.error(`Demo seed failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
