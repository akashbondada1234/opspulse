const mongoose = require('mongoose');

const connectionStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];

const getHealth = (_req, res) => {
  const database = connectionStates[mongoose.connection.readyState] || 'unknown';
  const healthy = database === 'connected';

  res.status(healthy ? 200 : 503).json({
    success: healthy,
    data: {
      application: 'ok',
      server: 'running',
      database,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
};

module.exports = { getHealth };
