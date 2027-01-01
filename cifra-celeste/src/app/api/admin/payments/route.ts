import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/admin';
import { getPayment, listPayments, savePayment, StoreUnavailable } from '@/lib/store';

const denied = () => NextResponse.json({ error: 'Senha incorreta.' }, { status: 401 });
const offline = () => NextResponse.json({ error: 'Banco de dados não configurado.' }, { status: 503 });

export async function GET(req: Request) {
  if (!isAdmin(req)) return denied();
  try {
    const payments = (await listPayments()).map((p) => ({
      id: p.id, code: p.code, product: p.product, status: p.status, createdAt: p.createdAt, name: p.input.name,
    }));
    return NextResponse.json({ payments });
  } catch (e) {
    if (e instanceof StoreUnavailable) return offline();
    throw e;
  }
}

export async function POST(req: Request) {
  if (!isAdmin(req)) return denied();
  const { id, action } = await req.json().catch(() => ({}));
  if (action !== 'approved' && action !== 'rejected') return NextResponse.json({ error: 'Ação inválida.' }, { status: 400 });
  const p = await getPayment(String(id));
  if (!p) return NextResponse.json({ error: 'Pedido não encontrado.' }, { status: 404 });
  await savePayment({ ...p, status: action, ...(action === 'approved' ? { approvedAt: new Date().toISOString() } : {}) });
  return NextResponse.json({ ok: true });
}
