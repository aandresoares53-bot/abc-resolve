import { NextResponse } from 'next/server';
import { buildDemo } from '@/lib/report';
import { parsePerson } from '@/lib/validate';

export async function POST(req: Request) {
  const person = parsePerson(await req.json().catch(() => null));
  if (typeof person === 'string') return NextResponse.json({ error: person }, { status: 400 });
  return NextResponse.json(buildDemo(person));
}
