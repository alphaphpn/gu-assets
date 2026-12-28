import { NextResponse } from 'next/server';
import { getPrisma } from '../../../../lib/prisma';
export const dynamic = 'force-dynamic';

export async function PATCH(request: Request, { params }: { params: { id: string } }) { return NextResponse.json(await getPrisma().user.update({ where: { id: Number(params.id) }, data: await request.json() })); }
export async function DELETE(_request: Request, { params }: { params: { id: string } }) { await getPrisma().user.delete({ where: { id: Number(params.id) } }); return new NextResponse(null, { status: 204 }); }
