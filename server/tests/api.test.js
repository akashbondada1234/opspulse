const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../server');
const Service = require('../models/Service');
const Incident = require('../models/Incident');
const Deployment = require('../models/Deployment');

const servicePayload = {
  name: 'Payments API',
  description: 'Handles customer payments',
  environment: 'Production',
  healthStatus: 'Operational',
};

const createService = (overrides = {}) => Service.create({ ...servicePayload, ...overrides });

const createIncident = (serviceId, overrides = {}) =>
  Incident.create({
    title: 'Checkout latency',
    description: 'Checkout requests are slower than the agreed threshold',
    severity: 'High',
    status: 'Open',
    service: serviceId,
    assignedTo: 'Payments Team',
    ...overrides,
  });

const createDeployment = (serviceId, overrides = {}) =>
  Deployment.create({
    service: serviceId,
    version: 'v1.0.0',
    environment: 'Production',
    status: 'Successful',
    releaseNotes: 'Initial release',
    deployedAt: new Date('2026-12-01T10:00:00.000Z'),
    ...overrides,
  });

describe('Health and fallback routes', () => {
  test('reports application, server, and connected database status', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toMatchObject({
      application: 'ok',
      server: 'running',
      database: 'connected',
    });
  });

  test('returns a consistent 404 response for unknown routes', async () => {
    const response = await request(app).get('/api/does-not-exist');

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({
      success: false,
      message: 'Route not found: GET /api/does-not-exist',
    });
  });

  test('rejects requests from unapproved CORS origins', async () => {
    const response = await request(app)
      .get('/api/health')
      .set('Origin', 'https://untrusted.example');

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
  });

  test('returns 400 for malformed JSON', async () => {
    const response = await request(app)
      .post('/api/services')
      .set('Content-Type', 'application/json')
      .send('{"name":');

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/invalid JSON/i);
  });

  test('rejects request bodies larger than the configured limit', async () => {
    const response = await request(app)
      .post('/api/services')
      .send({ name: 'Oversized service', description: 'x'.repeat(110 * 1024) });

    expect(response.status).toBe(413);
    expect(response.body.message).toMatch(/too large/i);
  });
});

describe('Service API', () => {
  test('creates a service and persists it in MongoDB', async () => {
    const response = await request(app).post('/api/services').send({
      ...servicePayload,
      name: '  Payments API  ',
    });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toMatchObject({
      name: 'Payments API',
      environment: 'Production',
      healthStatus: 'Operational',
    });
    expect(response.body.data.createdAt).toBeDefined();
    expect(await Service.countDocuments()).toBe(1);
  });

  test('rejects duplicate service names case-insensitively', async () => {
    await createService();

    const response = await request(app)
      .post('/api/services')
      .send({ ...servicePayload, name: 'payments api' });

    expect(response.status).toBe(409);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toMatch(/already exists/i);
  });

  test('validates required service fields', async () => {
    const response = await request(app).post('/api/services').send({ environment: 'Production' });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ success: false, message: 'Validation failed' });
    expect(response.body.errors).toContainEqual({
      field: 'name',
      message: 'Service name is required',
    });
  });

  test('lists and filters services', async () => {
    await createService({ name: 'Billing API', environment: 'Staging', healthStatus: 'Degraded' });
    await createService({ name: 'Payments API', environment: 'Production', healthStatus: 'Operational' });

    const response = await request(app)
      .get('/api/services')
      .query({ environment: 'Production', healthStatus: 'Operational' });

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].name).toBe('Payments API');
    expect(response.body.meta.total).toBe(1);
  });

  test('updates a service', async () => {
    const service = await createService();

    const response = await request(app)
      .put(`/api/services/${service._id}`)
      .send({ healthStatus: 'Degraded', description: 'Elevated error rate' });

    expect(response.status).toBe(200);
    expect(response.body.data.healthStatus).toBe('Degraded');
    expect(response.body.data.description).toBe('Elevated error rate');
  });

  test('rejects a service update that duplicates another name', async () => {
    await createService({ name: 'Billing API' });
    const service = await createService({ name: 'Payments API' });

    const response = await request(app)
      .put(`/api/services/${service._id}`)
      .send({ name: 'billing api' });

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/already exists/i);
  });

  test('rejects malformed service ids and returns 404 for missing services', async () => {
    const invalid = await request(app).get('/api/services/not-an-id');
    const missing = await request(app).get(`/api/services/${new mongoose.Types.ObjectId()}`);

    expect(invalid.status).toBe(400);
    expect(missing.status).toBe(404);
    expect(missing.body.message).toBe('Service not found');
  });

  test('deletes a service that has no references', async () => {
    const service = await createService();

    const response = await request(app).delete(`/api/services/${service._id}`);

    expect(response.status).toBe(200);
    expect(await Service.countDocuments()).toBe(0);
  });

  test('prevents deletion of a service referenced by incidents or deployments', async () => {
    const service = await createService();
    await createIncident(service._id);
    await createDeployment(service._id);

    const response = await request(app).delete(`/api/services/${service._id}`);

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/cannot be deleted/i);
    expect(await Service.exists({ _id: service._id })).toBeTruthy();
  });
});

describe('Incident API', () => {
  test('creates an incident with a populated service', async () => {
    const service = await createService();

    const response = await request(app).post('/api/incidents').send({
      title: 'Database connection pool exhausted',
      description: 'Application requests are timing out while waiting for a database connection',
      severity: 'Critical',
      service: service._id,
      assignedTo: 'Platform Team',
    });

    expect(response.status).toBe(201);
    expect(response.body.data.status).toBe('Open');
    expect(response.body.data.service).toMatchObject({
      name: 'Payments API',
      environment: 'Production',
      healthStatus: 'Operational',
    });
    expect(await Incident.countDocuments()).toBe(1);
  });

  test('validates incident fields and enum values', async () => {
    const service = await createService();
    const response = await request(app).post('/api/incidents').send({
      title: 'DB',
      description: 'short',
      severity: 'Urgent',
      service: service._id,
    });

    expect(response.status).toBe(400);
    expect(response.body.errors.map((error) => error.field)).toEqual(
      expect.arrayContaining(['title', 'description', 'severity'])
    );
  });

  test('rejects an incident linked to a missing service', async () => {
    const response = await request(app).post('/api/incidents').send({
      title: 'New incident',
      description: 'A sufficiently detailed incident description',
      severity: 'Low',
      service: new mongoose.Types.ObjectId(),
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Affected service does not exist');
  });

  test('searches, filters, and paginates incidents', async () => {
    const service = await createService();
    await createIncident(service._id, {
      title: 'Database latency spike',
      severity: 'High',
      status: 'Open',
    });
    await createIncident(service._id, {
      title: 'API gateway error rate',
      severity: 'Critical',
      status: 'Investigating',
    });
    await createIncident(service._id, {
      title: 'Cache miss storm',
      severity: 'Low',
      status: 'Resolved',
    });

    const search = await request(app).get('/api/incidents?search=database');
    const filtered = await request(app).get(
      '/api/incidents?severity=Critical&status=Investigating'
    );
    const paged = await request(app).get('/api/incidents?page=1&limit=2');
    const literalRegex = await request(app).get('/api/incidents?search=%28');

    expect(search.status).toBe(200);
    expect(search.body.data).toHaveLength(1);
    expect(search.body.data[0].title).toBe('Database latency spike');
    expect(filtered.body.data).toHaveLength(1);
    expect(filtered.body.data[0].title).toBe('API gateway error rate');
    expect(paged.body.data).toHaveLength(2);
    expect(paged.body.pagination).toMatchObject({
      page: 1,
      limit: 2,
      total: 3,
      totalPages: 2,
    });
    expect(literalRegex.status).toBe(200);
  });

  test('validates list query parameters', async () => {
    const response = await request(app).get('/api/incidents?status=Closed&page=0');

    expect(response.status).toBe(400);
    expect(response.body.errors.map((error) => error.field)).toEqual(
      expect.arrayContaining(['status', 'page'])
    );
  });

  test('gets and updates incident status and resolution notes', async () => {
    const service = await createService();
    const incident = await createIncident(service._id);

    const getResponse = await request(app).get(`/api/incidents/${incident._id}`);
    const updateResponse = await request(app)
      .put(`/api/incidents/${incident._id}`)
      .send({ status: 'Resolved', resolutionNotes: 'Connection pool size increased' });

    expect(getResponse.status).toBe(200);
    expect(getResponse.body.data.title).toBe('Checkout latency');
    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.data.status).toBe('Resolved');
    expect(updateResponse.body.data.resolutionNotes).toBe('Connection pool size increased');
  });

  test('rejects empty updates and invalid ids', async () => {
    const service = await createService();
    const incident = await createIncident(service._id);

    const emptyUpdate = await request(app).put(`/api/incidents/${incident._id}`).send({});
    const invalidId = await request(app).get('/api/incidents/not-an-id');
    const missing = await request(app).get(`/api/incidents/${new mongoose.Types.ObjectId()}`);

    expect(emptyUpdate.status).toBe(400);
    expect(invalidId.status).toBe(400);
    expect(missing.status).toBe(404);
  });

  test('deletes an incident', async () => {
    const service = await createService();
    const incident = await createIncident(service._id);

    const response = await request(app).delete(`/api/incidents/${incident._id}`);

    expect(response.status).toBe(200);
    expect(await Incident.countDocuments()).toBe(0);
  });
});

describe('Deployment API', () => {
  test('records a deployment with a populated service', async () => {
    const service = await createService();

    const response = await request(app).post('/api/deployments').send({
      service: service._id,
      version: 'v2.4.1',
      environment: 'Production',
      status: 'Successful',
      releaseNotes: 'Improved payment retries',
      deployedAt: '2026-12-01T10:00:00.000Z',
    });

    expect(response.status).toBe(201);
    expect(response.body.data.service.name).toBe('Payments API');
    expect(response.body.data.version).toBe('v2.4.1');
    expect(await Deployment.countDocuments()).toBe(1);
  });

  test('validates deployment dates, fields, and references', async () => {
    const service = await createService();
    const invalidDate = await request(app).post('/api/deployments').send({
      service: service._id,
      version: 'v1.0.0',
      environment: 'Production',
      status: 'Successful',
      deployedAt: 'not-a-date',
    });
    const missingService = await request(app).post('/api/deployments').send({
      service: new mongoose.Types.ObjectId(),
      version: 'v1.0.0',
      environment: 'Production',
      status: 'Successful',
    });

    expect(invalidDate.status).toBe(400);
    expect(invalidDate.body.errors).toContainEqual({
      field: 'deployedAt',
      message: 'Deployment date must be a valid ISO 8601 date',
    });
    expect(missingService.status).toBe(400);
    expect(missingService.body.message).toBe('Service does not exist');
  });

  test('filters deployment history and paginates results', async () => {
    const service = await createService();
    await createDeployment(service._id, {
      version: 'v1.0.0',
      status: 'Successful',
      releaseNotes: 'Initial release',
    });
    await createDeployment(service._id, {
      version: 'v1.1.0',
      status: 'Failed',
      releaseNotes: 'Rollback due to errors',
      deployedAt: new Date('2026-12-02T10:00:00.000Z'),
    });
    await createDeployment(service._id, {
      version: 'v1.2.0',
      status: 'Successful',
      releaseNotes: 'Retry improvements',
      deployedAt: new Date('2026-12-03T10:00:00.000Z'),
    });

    const filtered = await request(app).get('/api/deployments?status=Successful');
    const searched = await request(app).get('/api/deployments?search=retry');
    const paged = await request(app).get('/api/deployments?page=1&limit=2');

    expect(filtered.body.data).toHaveLength(2);
    expect(searched.body.data).toHaveLength(1);
    expect(searched.body.data[0].version).toBe('v1.2.0');
    expect(paged.body.data).toHaveLength(2);
    expect(paged.body.pagination.total).toBe(3);
  });

  test('updates and deletes a deployment', async () => {
    const service = await createService();
    const deployment = await createDeployment(service._id);

    const updateResponse = await request(app)
      .put(`/api/deployments/${deployment._id}`)
      .send({ status: 'Rolled Back', releaseNotes: 'Rolled back after monitoring' });
    const deleteResponse = await request(app).delete(`/api/deployments/${deployment._id}`);

    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.data.status).toBe('Rolled Back');
    expect(deleteResponse.status).toBe(200);
    expect(await Deployment.countDocuments()).toBe(0);
  });

  test('returns 404 for a missing deployment', async () => {
    const response = await request(app).get(
      `/api/deployments/${new mongoose.Types.ObjectId()}`
    );

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Deployment not found');
  });
});

describe('Dashboard API', () => {
  test('returns database-driven statistics and recent activity', async () => {
    const production = await createService({
      name: 'Payments API',
      environment: 'Production',
      healthStatus: 'Operational',
    });
    const staging = await createService({
      name: 'Billing API',
      environment: 'Staging',
      healthStatus: 'Down',
    });

    await createIncident(production._id, { status: 'Open', severity: 'Critical' });
    await createIncident(production._id, { status: 'Open', severity: 'High' });
    await createIncident(production._id, { status: 'Investigating', severity: 'Critical' });
    await createIncident(staging._id, { status: 'Investigating', severity: 'Medium' });
    await createIncident(staging._id, { status: 'Resolved', severity: 'Low' });
    await createIncident(staging._id, { status: 'Resolved', severity: 'Low' });

    await createDeployment(production._id, { status: 'Successful' });
    await createDeployment(staging._id, { status: 'Failed' });

    const response = await request(app).get('/api/dashboard/stats');

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      totalIncidents: 6,
      openIncidents: 2,
      investigatingIncidents: 2,
      resolvedIncidents: 2,
      criticalIncidents: 2,
      totalServices: 2,
    });
    expect(response.body.data.incidentStatusDistribution).toEqual([
      { label: 'Open', count: 2 },
      { label: 'Investigating', count: 2 },
      { label: 'Resolved', count: 2 },
    ]);
    expect(response.body.data.incidentSeverityDistribution).toEqual([
      { label: 'Critical', count: 2 },
      { label: 'High', count: 1 },
      { label: 'Medium', count: 1 },
      { label: 'Low', count: 2 },
    ]);
    expect(response.body.data.serviceHealthDistribution).toEqual([
      { label: 'Operational', count: 1 },
      { label: 'Degraded', count: 0 },
      { label: 'Down', count: 1 },
      { label: 'Maintenance', count: 0 },
    ]);
    expect(response.body.data.recentIncidents).toHaveLength(5);
    expect(response.body.data.recentDeployments).toHaveLength(2);
    expect(response.body.data.recentIncidents[0].service.name).toBeDefined();
  });
});
