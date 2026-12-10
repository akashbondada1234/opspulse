const { escapeRegex } = require('./escapeRegex');

const getPagination = (query, defaultLimit = 10) => {
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(query.limit, 10) || defaultLimit, 1), 100);

  return { page, limit, skip: (page - 1) * limit };
};

const getPaginationMeta = (total, page, limit) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});

const buildSearchFilter = (value) => {
  if (!value || !value.trim()) return null;
  return new RegExp(escapeRegex(value.trim()), 'i');
};

module.exports = { getPagination, getPaginationMeta, buildSearchFilter };
