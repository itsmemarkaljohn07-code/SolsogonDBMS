const prisma = require('../utils/prisma');
const { handleError, parseId } = require('../utils/controllerHelpers');

const OFFICIAL_REQUIRED = ['fullName', 'position', 'termStart', 'termEnd'];
const OFFICIAL_REQUIRED_LABELS = { fullName: 'Full name', position: 'Position', termStart: 'Term start', termEnd: 'Term end' };

const cleanOfficialData = (body) => ({
  ...(body.fullName      !== undefined && { fullName:      String(body.fullName) }),
  ...(body.position      !== undefined && { position:      String(body.position) }),
  ...(body.termStart                   && { termStart:     new Date(body.termStart) }),
  ...(body.termEnd                     && { termEnd:       new Date(body.termEnd) }),
  ...(body.contactNumber !== undefined && { contactNumber: body.contactNumber || null }),
  ...(body.photoUrl      !== undefined && { photoUrl:      body.photoUrl || null }),
  ...(body.order         !== undefined && { order:         parseInt(body.order) || 0 }),
});

const getOfficials = async (req, res) => {
  try {
    const officials = await prisma.official.findMany({ orderBy: { order: 'asc' } });
    res.json(officials);
  } catch (err) { handleError(res, err); }
};

const createOfficial = async (req, res) => {
  try {
    const data = cleanOfficialData(req.body);
    for (const field of OFFICIAL_REQUIRED) {
      if (!data[field]) return res.status(400).json({ error: `${OFFICIAL_REQUIRED_LABELS[field]} is required` });
    }
    const official = await prisma.official.create({ data });
    res.status(201).json(official);
  } catch (err) { handleError(res, err); }
};

const updateOfficial = async (req, res) => {
  try {
    const official = await prisma.official.update({ where: { id: parseId(req.params) }, data: cleanOfficialData(req.body) });
    res.json(official);
  } catch (err) { handleError(res, err); }
};

const deleteOfficial = async (req, res) => {
  try {
    await prisma.official.delete({ where: { id: parseId(req.params) } });
    res.json({ message: 'Official deleted' });
  } catch (err) { handleError(res, err); }
};

module.exports = { getOfficials, createOfficial, updateOfficial, deleteOfficial };