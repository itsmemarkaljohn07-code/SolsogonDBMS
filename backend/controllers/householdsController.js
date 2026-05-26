const prisma = require('../utils/prisma');
const { handleError, paginate, parseId, buildSearchWhere } = require('../utils/controllerHelpers');

const getHouseholds = async (req, res) => {
  try {
    const { skip, take, page } = paginate(req.query);
    const where = buildSearchWhere(req.query.search, ['householdNumber', 'address', 'purok']);

    const [households, total] = await Promise.all([
      prisma.household.findMany({
        where, skip, take, orderBy: { householdNumber: 'asc' },
        include: { members: { select: { id: true, fullName: true, age: true, sex: true } } }
      }),
      prisma.household.count({ where }),
    ]);

    res.json({ households, total, page, totalPages: Math.ceil(total / take) });
  } catch (err) { handleError(res, err); }
};

const createHousehold = async (req, res) => {
  try {
    const household = await prisma.household.create({ data: req.body });
    res.status(201).json(household);
  } catch (err) { handleError(res, err); }
};

const updateHousehold = async (req, res) => {
  try {
    const household = await prisma.household.update({ where: { id: parseId(req.params) }, data: req.body });
    res.json(household);
  } catch (err) { handleError(res, err); }
};

const deleteHousehold = async (req, res) => {
  try {
    const id = parseId(req.params);
    await prisma.resident.updateMany({ where: { householdId: id }, data: { householdId: null } });
    await prisma.household.delete({ where: { id } });
    res.json({ message: 'Household deleted' });
  } catch (err) { handleError(res, err); }
};

module.exports = { getHouseholds, createHousehold, updateHousehold, deleteHousehold };