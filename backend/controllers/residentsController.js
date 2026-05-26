const prisma = require('../utils/prisma');
const { handleError, paginate, parseId } = require('../utils/controllerHelpers');

// ─── Helpers ────────────────────────────────────────────────────────────────

const logAction = async (userId, action, description, entity, entityId) => {
  try {
    await prisma.activityLog.create({ data: { userId, action, description, entity, entityId } });
  } catch (e) {
    console.error('Log error:', e);
  }
};

const OFFICIAL_ROLES = ['BARANGAY_OFFICIAL', 'SK_MEMBER'];

const isOfficialRole = (role) => OFFICIAL_ROLES.includes(role);

const cleanResidentData = (body) => {
  const role    = body.residentRole || 'RESIDENT';
  const isOfficial = isOfficialRole(role);
  const alwaysInclude = new Set(['isSeniorCitizen', 'residentRole']);

  const fieldMappers = {
    fullName:            () => String(body.fullName),
    address:             () => String(body.address),
    purok:               () => String(body.purok),
    age:                 () => parseInt(body.age),
    sex:                 () => body.sex,
    civilStatus:         () => body.civilStatus,
    occupation:          () => body.occupation  ? String(body.occupation)  : null,
    contactNumber:       () => body.contactNumber ? String(body.contactNumber) : null,
    isVoter:             () => Boolean(body.isVoter),
    isPWD:               () => Boolean(body.isPWD),
    isSeniorCitizen:     () => parseInt(body.age) >= 60,
    dateOfBirth:         () => body.dateOfBirth ? new Date(body.dateOfBirth) : undefined,
    householdId:         () => body.householdId ? parseInt(body.householdId) : null,
    photoUrl:            () => body.photoUrl || null,
    residentRole:        () => role,
    barangayPosition:    () => role === 'BARANGAY_OFFICIAL' ? (body.barangayPosition || null) : null,
    skPosition:          () => role === 'SK_MEMBER'         ? (body.skPosition || null)        : null,
    termStart:           () => isOfficial && body.termStart ? new Date(body.termStart) : null,
    termEnd:             () => isOfficial && body.termEnd   ? new Date(body.termEnd)   : null,
    committeeAssignment: () => role === 'SK_MEMBER'         ? (body.committeeAssignment || null) : null,
  };

  return Object.entries(fieldMappers).reduce((data, [key, mapper]) => {
    if (alwaysInclude.has(key) || body[key] !== undefined) {
      const value = mapper();
      if (value !== undefined) data[key] = value;
    }
    return data;
  }, {});
};

// ─── Validation ─────────────────────────────────────────────────────────────

const REQUIRED_FIELDS = {
  fullName: 'Full name is required', address: 'Address is required',
  purok: 'Purok is required',        age: 'Age is required',
  sex: 'Sex is required',            civilStatus: 'Civil status is required',
  dateOfBirth: 'Date of birth is required',
};

const validateResidentData = (data, body) => {
  for (const [field, message] of Object.entries(REQUIRED_FIELDS)) {
    if (!data[field]) return message;
  }

  if (isOfficialRole(body.residentRole)) {
    const position = body.residentRole === 'BARANGAY_OFFICIAL' ? body.barangayPosition : body.skPosition;
    const label    = body.residentRole === 'BARANGAY_OFFICIAL' ? 'Barangay Officials'  : 'SK Members';
    if (!position)       return `Position is required for ${label}`;
    if (!body.termStart) return 'Term start date is required';
    if (!body.termEnd)   return 'Term end date is required';
  }

  return null;
};

// ─── Controllers ────────────────────────────────────────────────────────────

const getResidents = async (req, res) => {
  try {
    const { skip, take, page } = paginate(req.query);
    const { search, purok, sex, isSenior, isPWD, civilStatus, ageMin, ageMax } = req.query;

    const where = {
      ...(search && {
        OR: [
          { fullName:   { contains: search } },
          { address:    { contains: search } },
          { occupation: { contains: search } },
        ],
      }),
      ...(purok       && { purok:          { contains: purok } }),
      ...(sex         && { sex }),
      ...(civilStatus && { civilStatus }),
      ...(isSenior !== undefined && isSenior !== '' && { isSeniorCitizen: isSenior === 'true' }),
      ...(isPWD    !== undefined && isPWD    !== '' && { isPWD:           isPWD    === 'true' }),
      ...((ageMin || ageMax) && {
        age: {
          ...(ageMin && { gte: parseInt(ageMin) }),
          ...(ageMax && { lte: parseInt(ageMax) }),
        },
      }),
    };

    const [residents, total] = await Promise.all([
      prisma.resident.findMany({ where, skip, take, orderBy: { createdAt: 'desc' }, include: { household: true } }),
      prisma.resident.count({ where }),
    ]);

    res.json({ residents, total, page, totalPages: Math.ceil(total / take) });
  } catch (err) { handleError(res, err); }
};

const getResident = async (req, res) => {
  try {
    const resident = await prisma.resident.findUnique({
      where: { id: parseId(req.params) },
      include: { household: true, documentRequests: { orderBy: { dateRequested: 'desc' }, take: 5 } },
    });
    if (!resident) return res.status(404).json({ error: 'Resident not found' });
    res.json(resident);
  } catch (err) { handleError(res, err); }
};

const createResident = async (req, res) => {
  try {
    const data = cleanResidentData(req.body);
    const validationError = validateResidentData(data, req.body);
    if (validationError) return res.status(400).json({ error: validationError });

    const resident = await prisma.resident.create({ data });
    await logAction(req.user.id, 'CREATE', `Added resident: ${resident.fullName}`, 'Resident', resident.id);
    res.status(201).json(resident);
  } catch (err) { handleError(res, err); }
};

const updateResident = async (req, res) => {
  try {
    const data = cleanResidentData(req.body);
    const validationError = validateResidentData(data, req.body);
    if (validationError) return res.status(400).json({ error: validationError });

    const resident = await prisma.resident.update({ where: { id: parseId(req.params) }, data });
    await logAction(req.user.id, 'UPDATE', `Updated resident: ${resident.fullName}`, 'Resident', resident.id);
    res.json(resident);
  } catch (err) { handleError(res, err); }
};

const deleteResident = async (req, res) => {
  try {
    const id = parseId(req.params);
    const resident = await prisma.resident.findUnique({ where: { id } });
    if (!resident) return res.status(404).json({ error: 'Resident not found' });

    await prisma.documentRequest.deleteMany({ where: { residentId: id } });
    await prisma.resident.delete({ where: { id } });
    await logAction(req.user.id, 'DELETE', `Deleted resident: ${resident.fullName}`, 'Resident', resident.id);
    res.json({ message: 'Resident deleted successfully' });
  } catch (err) { handleError(res, err); }
};

module.exports = { getResidents, getResident, createResident, updateResident, deleteResident };