import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export async function GET() { return NextResponse.json(await prisma.user.findMany({ orderBy: { id: 'asc' }, select: { id: true, username: true, name: true, role: true, status: true, createdAt: true } })); }
export async function POST(request: Request) { const data = await request.json(); const user = await prisma.user.create({ data }); return NextResponse.json(user, { status: 201 }); }
