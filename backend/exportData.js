const prisma = require('./utils/prisma');
const fs = require('fs');

async function exportData() {
  console.log('Starting data export...');

  const data = {
    users:            await prisma.user.findMany(),
    officials:        await prisma.official.findMany(),
    households:       await prisma.household.findMany(),
    residents:        await prisma.resident.findMany(),
    documentRequests: await prisma.documentRequest.findMany(),
    incidents:        await prisma.incident.findMany(),
    complaints:       await prisma.complaint.findMany(),
    activityLogs:     await prisma.activityLog.findMany(),
  };

  fs.writeFileSync('solsogon_data.json', JSON.stringify(data, null, 2));
  
  console.log('✅ Data exported successfully to solsogon_data.json');
  console.log(`   Users:             ${data.users.length}`);
  console.log(`   Officials:         ${data.officials.length}`);
  console.log(`   Households:        ${data.households.length}`);
  console.log(`   Residents:         ${data.residents.length}`);
  console.log(`   Document Requests: ${data.documentRequests.length}`);
  console.log(`   Incidents:         ${data.incidents.length}`);
  console.log(`   Complaints:        ${data.complaints.length}`);
  console.log(`   Activity Logs:     ${data.activityLogs.length}`);

  await prisma.$disconnect();
}

exportData().catch(console.error);