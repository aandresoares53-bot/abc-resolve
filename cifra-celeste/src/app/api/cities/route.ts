import { NextResponse } from 'next/server';
import { searchCities } from '@/lib/cities';

export function GET(req: Request) {
  return NextResponse.json({ cities: searchCities(new URL(req.url).searchParams.get('q') ?? '') });
}
