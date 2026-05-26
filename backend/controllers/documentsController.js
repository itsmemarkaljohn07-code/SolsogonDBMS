const prisma = require('../utils/prisma');
const { handleError, paginate, parseId } = require('../utils/controllerHelpers');

const getRequests = async (req, res) => {
  try {
    const { skip, take, page } = paginate(req.query);
    const { search, status, documentType } = req.query;

    const where = {
      ...(status       && { status }),
      ...(documentType && { documentType }),
      ...(search       && { resident: { fullName: { contains: search, mode: 'insensitive' } } }),
    };

    const [requests, total] = await Promise.all([
      prisma.documentRequest.findMany({
        where, skip, take, orderBy: { dateRequested: 'desc' },
        include: { resident: { select: { fullName: true, address: true, purok: true } } }
      }),
      prisma.documentRequest.count({ where }),
    ]);

    res.json({ requests, total, page, totalPages: Math.ceil(total / take) });
  } catch (err) { handleError(res, err); }
};

const createRequest = async (req, res) => {
  try {
    const data = { ...req.body, ...(req.body.residentId && { residentId: parseInt(req.body.residentId) }) };
    const request = await prisma.documentRequest.create({
      data,
      include: { resident: { select: { fullName: true } } }
    });
    await prisma.activityLog.create({
      data: { userId: req.user.id, action: 'CREATE', description: `Document request created for ${request.resident.fullName}`, entity: 'DocumentRequest', entityId: request.id }
    });
    res.status(201).json(request);
  } catch (err) { handleError(res, err); }
};

const updateRequest = async (req, res) => {
  try {
    const data = { ...req.body, ...(req.body.status === 'RELEASED' && !req.body.dateReleased && { dateReleased: new Date() }) };
    const request = await prisma.documentRequest.update({
      where: { id: parseId(req.params) }, data,
      include: { resident: { select: { fullName: true } } }
    });
    res.json(request);
  } catch (err) { handleError(res, err); }
};

const deleteRequest = async (req, res) => {
  try {
    await prisma.documentRequest.delete({ where: { id: parseId(req.params) } });
    res.json({ message: 'Request deleted' });
  } catch (err) { handleError(res, err); }
};

const getDocumentData = async (req, res) => {
  try {
    const { residentId, documentType } = req.query;
    const resident = await prisma.resident.findUnique({
      where: { id: parseInt(residentId) },
      include: { household: true }
    });
    if (!resident) return res.status(404).json({ error: 'Resident not found' });

    const officials = await prisma.official.findMany({ orderBy: { order: 'asc' } });
    const punongBarangay = officials.find(o => o.position === 'Punong Barangay');

    res.json({ resident, punongBarangay, documentType, dateGenerated: new Date() });
  } catch (err) { handleError(res, err); }
};

module.exports = { getRequests, createRequest, updateRequest, deleteRequest, getDocumentData };