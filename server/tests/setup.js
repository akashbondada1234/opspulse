process.env.NODE_ENV = 'test';

const mongoose = require('mongoose');
const os = require('os');
const { MongoMemoryServer } = require('mongodb-memory-server');
const Service = require('../models/Service');
const Incident = require('../models/Incident');
const Deployment = require('../models/Deployment');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri(), {
    dbName: 'opspulse_test',
    // MongoDB driver 7 loads its default OS adapter with dynamic import(), which Jest's
    // CommonJS VM does not support. Supplying the adapter keeps the handshake valid.
    runtimeAdapters: { os },
  });
  await Promise.all([Service.init(), Incident.init(), Deployment.init()]);
});

afterEach(async () => {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});
