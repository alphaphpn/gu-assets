import { NextResponse } from 'next/server';
import { getPrisma } from '../../../lib/prisma';
export const dynamic = 'force-dynamic';

export async function GET() { return NextResponse.json(await getPrisma().user.findMany({ orderBy: { id: 'asc' }, select: { id: true, username: true, name: true, role: true, status: true, createdAt: true } })); }
export async function POST(request: Request) { const data = await request.json(); const user = await getPrisma().user.create({ data }); return NextResponse.json(user, { status: 201 }); }
