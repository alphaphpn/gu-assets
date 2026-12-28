import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
const file=path.join(process.cwd(),'data','users.json');
async function read(){return JSON.parse(await fs.readFile(file,'utf8'))} async function write(data:unknown[]){await fs.writeFile(file,JSON.stringify(data,null,2))}
export async function PATCH(request:Request,{params}:{params:{id:string}}){const users=await read();const user={...(await request.json()),id:Number(params.id)};await write(users.map((x:any)=>x.id===user.id?user:x));return NextResponse.json(user)}
export async function DELETE(_request:Request,{params}:{params:{id:string}}){const users=await read();await write(users.filter((x:any)=>x.id!==Number(params.id)));return new NextResponse(null,{status:204})}
