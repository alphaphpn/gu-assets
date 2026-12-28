import { NextResponse } from 'next/server';
import { getPrisma } from '../../../../lib/prisma';
export const dynamic = 'force-dynamic';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const data = await request.json();
  const item = await getPrisma().propertyItem.update({ where: { id: Number(params.id) }, data });
  return NextResponse.json(item);
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  await getPrisma().propertyItem.delete({ where: { id: Number(params.id) } });
  return new NextResponse(null, { status: 204 });
}
