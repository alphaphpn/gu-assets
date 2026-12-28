import { NextResponse } from 'next/server';
import { getPrisma } from '../../../lib/prisma';
export const dynamic = 'force-dynamic';

export async function GET() {
  const items = await getPrisma().propertyItem.findMany({ orderBy: { id: 'desc' } });
  return NextResponse.json(items);
}

export async function POST(request: Request) {
  const data = await request.json();
  const item = await getPrisma().propertyItem.create({ data: {
    propertyNumber: data.number, article: data.article, description: data.description,
    office: data.office || null, unit: data.unit, quantity: Number(data.qty),
    acquisitionCost: Number(data.cost), acquisitionYear: Number(data.year),
    condition: data.condition, accountablePerson: data.person, oldPropertyNoAssigned: data.oldPropertyNo || null,
    ppeSubMajorAccountGroup: data.ppeSubMajorAccountGroup || null, generalLedgerAccount: data.generalLedgerAccount || null,
    serialNumber: data.serialNumber || null, officeId: data.officeId || null,
    locationWhereabouts: data.locationWhereabouts || null, remarks: data.remarks || null,
  }});
  return NextResponse.json(item, { status: 201 });
}
