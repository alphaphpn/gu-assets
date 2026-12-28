import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
export const dynamic = 'force-dynamic';
const file = path.join(process.cwd(), 'data', 'users.json');
async function read(){return JSON.parse(await fs.readFile(file,'utf8'))} async function write(data:unknown[]){await fs.writeFile(file,JSON.stringify(data,null,2))}
export async function GET(){return NextResponse.json(await read(),{headers:{'Cache-Control':'no-store'}})}
export async function POST(request:Request){const users=await read();const user={...(await request.json()),id:Date.now()};users.push(user);await write(users);return NextResponse.json(user,{status:201})}
