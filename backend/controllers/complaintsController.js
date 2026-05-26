const prisma = require('../utils/prisma');
const { handleError, paginate, parseId, buildSearchWhere } = require('../utils/controllerHelpers');

const getComplaints = async (req, res) => {
  try {
    const { skip, take, page } = paginate(req.query);
    const { search, status } = req.query;

    const where = {
      ...(status && { status }),
      ...buildSearchWhere(search, ['residentName', 'complaintDetails'], true),
    };

    const [complaints, total] = await Promise.all([
      prisma.complaint.findMany({ where, skip, take, orderBy: { dateFiled: 'desc' } }),
      prisma.complaint.count({ where }),
    ]);

    res.json({ complaints, total, page, totalPages: Math.ceil(total / take) });
  } catch (err) { handleError(res, err); }
};

const createComplaint = async (req, res) => {
  try {
    const data = { ...req.body, ...(req.body.dateFiled && { dateFiled: new Date(req.body.dateFiled) }) };
    const complaint = await prisma.complaint.create({ data });
    res.status(201).json(complaint);
  } catch (err) { handleError(res, err); }
};

const updateComplaint = async (req, res) => {
  try {
    const complaint = await prisma.complaint.update({ where: { id: parseId(req.params) }, data: req.body });
    res.json(complaint);
  } catch (err) { handleError(res, err); }
};

const deleteComplaint = async (req, res) => {
  try {
    await prisma.complaint.delete({ where: { id: parseId(req.params) } });
    res.json({ message: 'Complaint deleted' });
  } catch (err) { handleError(res, err); }
};

module.exports = { getComplaints, createComplaint, updateComplaint, deleteComplaint };