import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { PRODUCTS, type ProductId } from '@/lib/report';
import { parsePerson } from '@/lib/validate';
import { addPayment, StoreUnavailable, tooMany } from '@/lib/store';

async function notify(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) { console.warn('[telegram] variáveis não configuradas'); return; }
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text }),
    });
    if (!res.ok) console.error('[telegram] status', res.status);
  } catch {
    console.error('[telegram] falha de rede');
  }
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const product = body?.product as ProductId;
  const code = String(body?.code ?? '');
  if (!Object.hasOwn(PRODUCTS, product) || !/^CC[A-Z0-9]{6,10}$/.test(code)) {
    return NextResponse.json({ error: 'Pedido inválido.' }, { status: 400 });
  }
  const person = parsePerson(body);
  if (typeof person === 'string') return NextResponse.json({ error: person }, { status: 400 });

  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? 'local';
    if (await tooMany(ip, 10)) return NextResponse.json({ error: 'Muitas tentativas. Aguarde um pouco.' }, { status: 429 });
    const id = randomUUID();
    await addPayment({ id, code, product, status: 'pending', createdAt: new Date().toISOString(), input: { product, ...person } });
    const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    await notify(`✨ Cifra Celeste: pagamento a conferir\n${PRODUCTS[product].name} · ${PRODUCTS[product].label}\nCódigo: ${code}\nCliente: ${person.name}`
      + (host ? `\nAprovar: https://${host}/admin/payments` : ''));
    return NextResponse.json({ id });
  } catch (e) {
    if (e instanceof StoreUnavailable) return NextResponse.json({ error: 'Pagamento indisponível no momento. Não faça o PIX agora.' }, { status: 503 });
    throw e;
  }
}
