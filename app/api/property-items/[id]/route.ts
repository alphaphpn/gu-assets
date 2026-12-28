import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
export const dynamic = 'force-dynamic';
const file = path.join(process.cwd(), 'data', 'property-items.json');
async function readItems(){try{return JSON.parse(await fs.readFile(file,'utf8'))}catch{return []}}
async function writeItems(items:unknown[]){await fs.writeFile(file,JSON.stringify(items,null,2))}
export async function PATCH(request:Request,{params}:{params:{id:string}}){const items=await readItems();const data=await request.json();const item={...data,id:Number(params.id)};await writeItems(items.map((x:any)=>x.id===item.id?item:x));return NextResponse.json(item)}
export async function DELETE(_request:Request,{params}:{params:{id:string}}){const items=await readItems();await writeItems(items.filter((x:any)=>x.id!==Number(params.id)));return new NextResponse(null,{status:204})}
