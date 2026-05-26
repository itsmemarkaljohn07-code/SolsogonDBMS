const prisma = require('../utils/prisma');
const { handleError } = require('../utils/controllerHelpers');

// Maps report type → { query args, filename }
const REPORT_CONFIG = {
  residents: {
    query: () => prisma.resident.findMany({ orderBy: { fullName: 'asc' }, include: { household: true } }),
    filename: 'residents-report',
  },
  seniors: {
    query: () => prisma.resident.findMany({ where: { isSeniorCitizen: true }, orderBy: { fullName: 'asc' } }),
    filename: 'senior-citizens-report',
  },
  pwd: {
    query: () => prisma.resident.findMany({ where: { isPWD: true }, orderBy: { fullName: 'asc' } }),
    filename: 'pwd-report',
  },
  voters: {
    query: () => prisma.resident.findMany({ where: { isVoter: true }, orderBy: { fullName: 'asc' } }),
    filename: 'voters-report',
  },
  documents: {
    query: () => prisma.documentRequest.findMany({
      orderBy: { dateRequested: 'desc' },
      include: { resident: { select: { fullName: true } } }
    }),
    filename: 'document-requests-report',
  },
  incidents: {
    query: () => prisma.incident.findMany({ orderBy: { dateTime: 'desc' } }),
    filename: 'incidents-report',
  },
};

const getReports = async (req, res) => {
  try {
    const { type } = req.query;
    const config = REPORT_CONFIG[type];
    if (!config) return res.status(400).json({ error: 'Invalid report type' });

    const data = await config.query();
    res.json({ data, filename: config.filename, type, total: data.length });
  } catch (err) { handleError(res, err); }
};

module.exports = { getReports };