// ─── Shared Controller Utilities ────────────────────────────────────────────

/**
 * Sends a 500 error response. Use in every catch block.
 */
const handleError = (res, err) => {
  console.error(err);
  res.status(500).json({ error: err.message });
};

/**
 * Parses pagination params from req.query.
 * Returns { skip, take, page }.
 */
const paginate = (query, defaultLimit = 10) => {
  const page  = parseInt(query.page)  || 1;
  const take  = parseInt(query.limit) || defaultLimit;
  const skip  = (page - 1) * take;
  return { skip, take, page };
};

/**
 * Parses an integer ID from req.params.
 */
const parseId = (params) => parseInt(params.id);

/**
 * Builds a Prisma `where` object for a text search across multiple fields.
 * @param {string} search - The search term.
 * @param {string[]} fields - Field names to search in.
 * @param {boolean} insensitive - Whether to use case-insensitive mode.
 */
const buildSearchWhere = (search, fields, insensitive = false) => {
  if (!search) return {};
  const mode = insensitive ? { mode: 'insensitive' } : {};
  return { OR: fields.map(f => ({ [f]: { contains: search, ...mode } })) };
};

module.exports = { handleError, paginate, parseId, buildSearchWhere };