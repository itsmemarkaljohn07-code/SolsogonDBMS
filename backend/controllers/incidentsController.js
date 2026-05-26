const prisma = require('../utils/prisma');
const { handleError, paginate, parseId, buildSearchWhere } = require('../utils/controllerHelpers');

const getIncidents = async (req, res) => {
  try {
    const { skip, take, page } = paginate(req.query);
    const { search, status } = req.query;

    const where = {
      ...(status && { status }),
      ...buildSearchWhere(search, ['incidentType', 'personsInvolved', 'description'], true),
    };

    const [incidents, total] = await Promise.all([
      prisma.incident.findMany({ where, skip, take, orderBy: { dateTime: 'desc' } }),
      prisma.incident.count({ where }),
    ]);

    res.json({ incidents, total, page, totalPages: Math.ceil(total / take) });
  } catch (err) { handleError(res, err); }
};

const createIncident = async (req, res) => {
  try {
    const data = { ...req.body, ...(req.body.dateTime && { dateTime: new Date(req.body.dateTime) }) };
    const incident = await prisma.incident.create({ data });
    await prisma.activityLog.create({
      data: { userId: req.user.id, action: 'CREATE', description: `Incident recorded: ${incident.incidentType}`, entity: 'Incident', entityId: incident.id }
    });
    res.status(201).json(incident);
  } catch (err) { handleError(res, err); }
};

const updateIncident = async (req, res) => {
  try {
    const data = { ...req.body, ...(req.body.dateTime && { dateTime: new Date(req.body.dateTime) }) };
    const incident = await prisma.incident.update({ where: { id: parseId(req.params) }, data });
    res.json(incident);
  } catch (err) { handleError(res, err); }
};

const deleteIncident = async (req, res) => {
  try {
    await prisma.incident.delete({ where: { id: parseId(req.params) } });
    res.json({ message: 'Incident deleted' });
  } catch (err) { handleError(res, err); }
};

module.exports = { getIncidents, createIncident, updateIncident, deleteIncident };