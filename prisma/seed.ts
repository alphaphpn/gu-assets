import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() { await prisma.user.createMany({ data: [
  { username: 'sadmin', name: 'Super Administrator', role: 'Super Admin', password: 'GU-Sadmin-2026!' },
  { username: 'genser', name: 'General Services In-charge', role: 'General Services', password: 'GU-Genser-2026!' },
  { username: 'viewer', name: 'Property Viewer', role: 'Viewer', password: 'GU-Viewer-2026!' },
], skipDuplicates: true }); }
main().finally(() => prisma.$disconnect());
