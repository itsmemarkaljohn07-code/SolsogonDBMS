const prisma = require('../utils/prisma');
const { handleError, paginate, buildSearchWhere } = require('../utils/controllerHelpers');

const getLogs = async (req, res) => {
  try {
    const { skip, take, page } = paginate(req.query, 20);
    const where = buildSearchWhere(req.query.search, ['action', 'description'], true);

    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where, skip, take, orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true, role: true } } }
      }),
      prisma.activityLog.count({ where }),
    ]);

    res.json({ logs, total, page, totalPages: Math.ceil(total / take) });
  } catch (err) { handleError(res, err); }
};

module.exports = { getLogs };