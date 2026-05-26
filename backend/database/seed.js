const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const filipinoNames = [
  { firstName: 'Juan', lastName: 'Dela Cruz', sex: 'MALE' },
  { firstName: 'Maria', lastName: 'Santos', sex: 'FEMALE' },
  { firstName: 'Jose', lastName: 'Reyes', sex: 'MALE' },
  { firstName: 'Ana', lastName: 'Garcia', sex: 'FEMALE' },
  { firstName: 'Pedro', lastName: 'Bautista', sex: 'MALE' },
  { firstName: 'Rosa', lastName: 'Aquino', sex: 'FEMALE' },
  { firstName: 'Carlos', lastName: 'Ramos', sex: 'MALE' },
  { firstName: 'Elena', lastName: 'Torres', sex: 'FEMALE' },
  { firstName: 'Miguel', lastName: 'Flores', sex: 'MALE' },
  { firstName: 'Lourdes', lastName: 'Castillo', sex: 'FEMALE' },
  { firstName: 'Antonio', lastName: 'Villanueva', sex: 'MALE' },
  { firstName: 'Nena', lastName: 'Cruz', sex: 'FEMALE' },
  { firstName: 'Roberto', lastName: 'Mendoza', sex: 'MALE' },
  { firstName: 'Gloria', lastName: 'Morales', sex: 'FEMALE' },
  { firstName: 'Francisco', lastName: 'Gonzales', sex: 'MALE' },
  { firstName: 'Corazon', lastName: 'Hernandez', sex: 'FEMALE' },
  { firstName: 'Eduardo', lastName: 'Perez', sex: 'MALE' },
  { firstName: 'Marilou', lastName: 'Navarro', sex: 'FEMALE' },
  { firstName: 'Ricardo', lastName: 'Domingo', sex: 'MALE' },
  { firstName: 'Teresita', lastName: 'Salazar', sex: 'FEMALE' },
  { firstName: 'Rodrigo', lastName: 'Espinosa', sex: 'MALE' },
  { firstName: 'Felicidad', lastName: 'Miranda', sex: 'FEMALE' },
  { firstName: 'Ernesto', lastName: 'Aguilar', sex: 'MALE' },
  { firstName: 'Maricel', lastName: 'Reyes', sex: 'FEMALE' },
  { firstName: 'Danilo', lastName: 'Medina', sex: 'MALE' },
  { firstName: 'Rosario', lastName: 'Lim', sex: 'FEMALE' },
  { firstName: 'Reynaldo', lastName: 'Tan', sex: 'MALE' },
  { firstName: 'Elvira', lastName: 'Ong', sex: 'FEMALE' },
  { firstName: 'Wilfredo', lastName: 'Pascual', sex: 'MALE' },
  { firstName: 'Leonora', lastName: 'Santiago', sex: 'FEMALE' },
  { firstName: 'Benjamin', lastName: 'Ocampo', sex: 'MALE' },
  { firstName: 'Carmelita', lastName: 'Dela Rosa', sex: 'FEMALE' },
  { firstName: 'Marcelo', lastName: 'Ibarra', sex: 'MALE' },
  { firstName: 'Adoracion', lastName: 'Quizon', sex: 'FEMALE' },
  { firstName: 'Florencio', lastName: 'Soriano', sex: 'MALE' },
  { firstName: 'Pacita', lastName: 'Magno', sex: 'FEMALE' },
  { firstName: 'Herminio', lastName: 'Velasco', sex: 'MALE' },
  { firstName: 'Ligaya', lastName: 'Macasaet', sex: 'FEMALE' },
  { firstName: 'Gregorio', lastName: 'Andres', sex: 'MALE' },
  { firstName: 'Josephine', lastName: 'Pangilinan', sex: 'FEMALE' },
];

const puroks = ['Purok 1', 'Purok 2', 'Purok 3', 'Purok 4', 'Purok 5', 'Sitio Riverside', 'Sitio Hilltop', 'Sitio Crossing'];
const occupations = ['Tricycle Driver', 'Farmer', 'Vendor', 'Housewife', 'Teacher', 'Carpenter', 'Fisherman', 'Store Owner', 'Government Employee', 'Student', 'OFW', 'Nurse', 'Laborer', 'Jeepney Driver'];
const civilStatuses = ['SINGLE', 'MARRIED', 'WIDOWED', 'SEPARATED'];

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateContactNumber() {
  return '09' + Math.floor(Math.random() * 1000000000).toString().padStart(9, '0').substring(0, 9);
}

function generateDOB(age) {
  const year = new Date().getFullYear() - age;
  const month = randomBetween(1, 12);
  const day = randomBetween(1, 28);
  return new Date(year, month - 1, day);
}

async function main() {
  console.log('🌱 Starting seed...');

  // Clear existing data
  await prisma.activityLog.deleteMany();
  await prisma.documentRequest.deleteMany();
  await prisma.incident.deleteMany();
  await prisma.complaint.deleteMany();
  await prisma.resident.deleteMany();
  await prisma.household.deleteMany();
  await prisma.official.deleteMany();
  await prisma.user.deleteMany();

  // Create Users
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const staffPassword = await bcrypt.hash('Staff@123', 10);

  await prisma.user.createMany({
    data: [
      {
        email: 'admin@solsogon.gov.ph',
        password: adminPassword,
        name: 'Barangay Admin',
        role: 'ADMIN',
      },
      {
        email: 'staff@solsogon.gov.ph',
        password: staffPassword,
        name: 'Barangay Staff',
        role: 'STAFF',
      },
    ],
  });
  console.log('✅ Users created');

  // Create Officials
  await prisma.official.createMany({
    data: [
      { position: 'Punong Barangay', fullName: 'Hon. Roberto S. Mendoza', termStart: new Date('2023-01-01'), termEnd: new Date('2025-12-31'), contactNumber: '09171234567', order: 1 },
      { position: 'Barangay Kagawad', fullName: 'Hon. Maria T. Santos', termStart: new Date('2023-01-01'), termEnd: new Date('2025-12-31'), contactNumber: '09182345678', order: 2 },
      { position: 'Barangay Kagawad', fullName: 'Hon. Jose R. Reyes', termStart: new Date('2023-01-01'), termEnd: new Date('2025-12-31'), contactNumber: '09193456789', order: 3 },
      { position: 'Barangay Kagawad', fullName: 'Hon. Ana G. Garcia', termStart: new Date('2023-01-01'), termEnd: new Date('2025-12-31'), contactNumber: '09204567890', order: 4 },
      { position: 'Barangay Kagawad', fullName: 'Hon. Pedro B. Bautista', termStart: new Date('2023-01-01'), termEnd: new Date('2025-12-31'), contactNumber: '09215678901', order: 5 },
      { position: 'Barangay Kagawad', fullName: 'Hon. Rosa A. Aquino', termStart: new Date('2023-01-01'), termEnd: new Date('2025-12-31'), contactNumber: '09226789012', order: 6 },
      { position: 'Barangay Kagawad', fullName: 'Hon. Carlos F. Ramos', termStart: new Date('2023-01-01'), termEnd: new Date('2025-12-31'), contactNumber: '09237890123', order: 7 },
      { position: 'Barangay Kagawad', fullName: 'Hon. Elena T. Torres', termStart: new Date('2023-01-01'), termEnd: new Date('2025-12-31'), contactNumber: '09248901234', order: 8 },
      { position: 'SK Chairperson', fullName: 'Hon. Miguel F. Flores Jr.', termStart: new Date('2023-01-01'), termEnd: new Date('2025-12-31'), contactNumber: '09259012345', order: 9 },
      { position: 'Barangay Secretary', fullName: 'Lourdes C. Castillo', termStart: new Date('2023-01-01'), termEnd: new Date('2025-12-31'), contactNumber: '09260123456', order: 10 },
      { position: 'Barangay Treasurer', fullName: 'Antonio V. Villanueva', termStart: new Date('2023-01-01'), termEnd: new Date('2025-12-31'), contactNumber: '09271234567', order: 11 },
    ],
  });
  console.log('✅ Officials created');

  // Create Households
  const households = [];
  for (let i = 1; i <= 15; i++) {
    const purok = randomElement(puroks);
    const hh = await prisma.household.create({
      data: {
        householdNumber: `HH-2024-${String(i).padStart(3, '0')}`,
        address: `${randomBetween(1, 100)} ${purok} Street`,
        purok,
      },
    });
    households.push(hh);
  }
  console.log('✅ Households created');

  // Create Residents
  const residents = [];
  for (let i = 0; i < filipinoNames.length; i++) {
    const person = filipinoNames[i];
    const age = randomBetween(18, 80);
    const isSenior = age >= 60;
    const isPWD = Math.random() < 0.1;
    const household = randomElement(households);

    const resident = await prisma.resident.create({
      data: {
        fullName: `${person.firstName} ${person.lastName}`,
        address: `${randomBetween(1, 200)} ${household.purok} Street, Barangay Solsogon`,
        purok: household.purok,
        age,
        sex: person.sex,
        civilStatus: randomElement(civilStatuses),
        occupation: randomElement(occupations),
        contactNumber: generateContactNumber(),
        isVoter: age >= 18 && Math.random() > 0.2,
        isPWD,
        isSeniorCitizen: isSenior,
        dateOfBirth: generateDOB(age),
        householdId: household.id,
      },
    });
    residents.push(resident);
  }
  console.log('✅ Residents created');

  // Update household heads
  for (const hh of households) {
    const hhResidents = residents.filter(r => r.householdId === hh.id);
    if (hhResidents.length > 0) {
      // No direct headResidentId in schema but we can note it
    }
  }

  // Create Document Requests
  const docTypes = ['BARANGAY_CERTIFICATE', 'CERTIFICATE_OF_INDIGENCY', 'BARANGAY_CLEARANCE', 'RESIDENCY_CERTIFICATE', 'BUSINESS_CLEARANCE'];
  const purposes = ['Employment', 'Loan Application', 'School Enrollment', 'Travel', 'Business Permit', 'Government Transaction'];

  for (let i = 0; i < 25; i++) {
    const resident = randomElement(residents);
    const isReleased = Math.random() > 0.4;
    const dateRequested = new Date(Date.now() - randomBetween(1, 30) * 24 * 60 * 60 * 1000);

    await prisma.documentRequest.create({
      data: {
        residentId: resident.id,
        documentType: randomElement(docTypes),
        purpose: randomElement(purposes),
        dateRequested,
        status: isReleased ? 'RELEASED' : 'PENDING',
        dateReleased: isReleased ? new Date(dateRequested.getTime() + randomBetween(1, 5) * 24 * 60 * 60 * 1000) : null,
      },
    });
  }
  console.log('✅ Document requests created');

  // Create Incidents
  const incidentTypes = ['Theft', 'Dispute', 'Noise Complaint', 'Trespassing', 'Vandalism', 'Domestic Issue', 'Missing Person'];
  for (let i = 0; i < 10; i++) {
    await prisma.incident.create({
      data: {
        incidentType: randomElement(incidentTypes),
        dateTime: new Date(Date.now() - randomBetween(1, 60) * 24 * 60 * 60 * 1000),
        personsInvolved: `${randomElement(filipinoNames).firstName} ${randomElement(filipinoNames).lastName}`,
        description: `Incident reported in ${randomElement(puroks)}. Barangay officials responded accordingly.`,
        status: Math.random() > 0.4 ? 'RESOLVED' : 'OPEN',
        resolution: Math.random() > 0.5 ? 'Matter settled amicably between parties.' : null,
      },
    });
  }
  console.log('✅ Incidents created');

  // Create Complaints
  for (let i = 0; i < 8; i++) {
    const person = randomElement(filipinoNames);
    await prisma.complaint.create({
      data: {
        residentName: `${person.firstName} ${person.lastName}`,
        complaintDetails: `Complaint regarding neighborhood disturbance in ${randomElement(puroks)}.`,
        dateFiled: new Date(Date.now() - randomBetween(1, 45) * 24 * 60 * 60 * 1000),
        status: randomElement(['OPEN', 'UNDER_REVIEW', 'RESOLVED']),
        resolutionNotes: Math.random() > 0.5 ? 'Barangay mediation conducted.' : null,
      },
    });
  }
  console.log('✅ Complaints created');

  // Create Activity Logs
  const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
  await prisma.activityLog.createMany({
    data: [
      { userId: admin.id, action: 'SYSTEM_INIT', description: 'System initialized with seed data', entity: 'System' },
      { userId: admin.id, action: 'BULK_CREATE', description: '40 residents added to the system', entity: 'Resident' },
      { userId: admin.id, action: 'BULK_CREATE', description: '11 officials added to the system', entity: 'Official' },
    ],
  });
  console.log('✅ Activity logs created');

  console.log('\n🎉 Seed completed successfully!');
  console.log('📊 Summary:');
  console.log(`   Users: 2`);
  console.log(`   Officials: 11`);
  console.log(`   Households: ${households.length}`);
  console.log(`   Residents: ${filipinoNames.length}`);
  console.log(`   Document Requests: 25`);
  console.log(`   Incidents: 10`);
  console.log(`   Complaints: 8`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
