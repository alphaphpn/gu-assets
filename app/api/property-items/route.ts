import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
export const dynamic = 'force-dynamic';
const file = path.join(process.cwd(), 'data', 'property-items.json');
async function readItems(){try{return JSON.parse(await fs.readFile(file,'utf8'))}catch{await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,'[]');return []}}
async function writeItems(items:unknown[]){await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,JSON.stringify(items,null,2))}
export async function GET(){return NextResponse.json(await readItems(),{headers:{'Cache-Control':'no-store'}})}
export async function POST(request:Request){const items=await readItems();const data=await request.json();const item={...data,id:Date.now()};items.unshift(item);await writeItems(items);return NextResponse.json(item,{status:201})}
