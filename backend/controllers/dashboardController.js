const prisma = require('../utils/prisma');

// ─── Constants ───────────────────────────────────────────────────────────────

const VALID_PUROKS = ['Purok 1', 'Purok 2', 'Purok 3', 'Purok 4', 'Purok 5', 'Purok 6', 'Purok 7'];

// ─── Controllers ─────────────────────────────────────────────────────────────

const getStats = async (req, res) => {
  try {
    const [
      totalResidents, maleCount, femaleCount, seniorCount, pwdCount,
      voterCount, totalHouseholds, pendingDocs, totalDocRequests,
      openIncidents, openComplaints, recentLogs
    ] = await Promise.all([
      prisma.resident.count(),
      prisma.resident.count({ where: { sex: 'MALE' } }),
      prisma.resident.count({ where: { sex: 'FEMALE' } }),
      prisma.resident.count({ where: { isSeniorCitizen: true } }),
      prisma.resident.count({ where: { isPWD: true } }),
      prisma.resident.count({ where: { isVoter: true } }),
      prisma.household.count(),
      prisma.documentRequest.count({ where: { status: 'PENDING' } }),
      prisma.documentRequest.count(),
      prisma.incident.count({ where: { status: 'OPEN' } }),
      prisma.complaint.count({ where: { status: { in: ['OPEN', 'UNDER_REVIEW'] } } }),
      prisma.activityLog.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true } } }
      })
    ]);

    // Age group breakdown
    const allResidents = await prisma.resident.findMany({ select: { age: true } });
    const ageGroups = {
      children: allResidents.filter(r => r.age <  18).length,
      youth:    allResidents.filter(r => r.age >= 18 && r.age <= 35).length,
      adults:   allResidents.filter(r => r.age >= 36 && r.age <= 59).length,
      seniors:  allResidents.filter(r => r.age >= 60).length,
    };

    // ✅ FIX: Only include Purok 1–7, sorted numerically — excludes Sitio Crossing,
    //         Sitio Riverside, and any other non-standard puroks
    const rawPurokData = await prisma.resident.groupBy({
      by: ['purok'],
      _count: { id: true },
    });

    const purokData = VALID_PUROKS.map(purok => {
      const found = rawPurokData.find(p => p.purok === purok);
      return { purok, count: found ? found._count.id : 0 };
    });

    // Document type breakdown (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyDocs = await prisma.documentRequest.groupBy({
      by: ['documentType'],
      _count: { id: true },
      where: { dateRequested: { gte: sixMonthsAgo } }
    });

    res.json({
      population:  { total: totalResidents, male: maleCount, female: femaleCount },
      sectors:     { seniors: seniorCount, pwd: pwdCount, voters: voterCount },
      households:  totalHouseholds,
      documents:   { pending: pendingDocs, total: totalDocRequests },
      incidents:   { open: openIncidents },
      complaints:  { open: openComplaints },
      ageGroups,
      purokData,
      monthlyDocs: monthlyDocs.map(d => ({ type: d.documentType, count: d._count.id })),
      recentLogs,
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getStats };