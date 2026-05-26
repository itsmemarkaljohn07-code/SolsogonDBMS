const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const result = await prisma.household.updateMany({
    data: { address: 'Barangay Solsogon, Sta. Margarita Samar' }
  });
  console.log('✅ Updated', result.count, 'households successfully!');
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
