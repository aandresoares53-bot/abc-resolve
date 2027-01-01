import { NextResponse } from 'next/server';
import { buildReport } from '@/lib/report';
import { getPayment } from '@/lib/store';

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get('id') ?? '';
  const p = await getPayment(id).catch(() => undefined);
  if (p === undefined) return NextResponse.json({ status: 'error' }, { status: 503 });
  if (!p) return NextResponse.json({ status: 'unknown' });
  // o relatório só sai do servidor depois da aprovação
  return NextResponse.json({ status: p.status, ...(p.status === 'approved' ? { report: buildReport(p.input) } : {}) });
}
