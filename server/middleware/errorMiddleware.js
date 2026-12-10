const errorHandler = (error, _req, res, _next) => {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Internal server error';
  let errors;

  if (error.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Request body contains invalid JSON';
  }

  if (error.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body is too large';
  }

  if (error.name === 'CastError') {
    statusCode = 400;
    message = error.kind === 'ObjectId' ? 'Invalid record id' : 'Invalid field value';
  }

  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  }

  if (error.code === 11000) {
    statusCode = 409;
    const field = Object.keys(error.keyValue || error.keyPattern || {})[0] || 'field';
    message = `A record with that ${field} already exists`;
  }

  if (Array.isArray(error.errors)) {
    errors = error.errors;
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  const payload = { success: false, message };
  if (errors) payload.errors = errors;

  res.status(statusCode).json(payload);
};

module.exports = errorHandler;
