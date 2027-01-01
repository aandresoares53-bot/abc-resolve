import type { Input, ProductId } from './report';

const URL_ = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

// memória apenas em desenvolvimento local
const memory = new Map<string, any>();

export class StoreUnavailable extends Error {}

async function redis(cmd: (string | number)[]): Promise<any> {
  if (!URL_ || !TOKEN) {
    if (process.env.NODE_ENV === 'production' && !process.env.ALLOW_MEMORY_STORE) throw new StoreUnavailable();
    const [op, key, ...rest] = cmd.map(String);
    const name = `cc:${key}`;
    if (op === 'set') memory.set(name, rest[0]);
    if (op === 'get') return memory.get(name) ?? null;
    if (op === 'incr') { memory.set(name, (memory.get(name) ?? 0) + 1); return memory.get(name); }
    if (op === 'lpush') memory.set(name, [rest[0], ...(memory.get(name) ?? [])]);
    if (op === 'lrange') return memory.get(name) ?? [];
    return 'OK';
  }
  const res = await fetch(URL_, {
    method: 'POST', cache: 'no-store',
    headers: { Authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify(cmd),
  });
  if (!res.ok) throw new StoreUnavailable();
  return (await res.json()).result ?? null;
}

export interface Payment {
  id: string; code: string; product: ProductId; createdAt: string;
  status: 'pending' | 'approved' | 'rejected'; input: Input;
}

// prefixo próprio: o banco Redis pode ser o mesmo de outro site
const DAY = 86_400;
const key = (id: string) => `cifra:payment:${id}`;
const LIST = 'cifra:payments';

export async function savePayment(p: Payment) {
  await redis(['set', key(p.id), JSON.stringify(p), 'EX', (p.status === 'approved' ? 30 : 7) * DAY]);
}
export async function getPayment(id: string): Promise<Payment | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const raw = await redis(['get', key(id)]);
  return raw ? (typeof raw === 'string' ? JSON.parse(raw) : raw) : null;
}
export async function addPayment(p: Payment) {
  await savePayment(p);
  await redis(['lpush', LIST, p.id]);
  await redis(['ltrim', LIST, 0, 199]);
}
export async function listPayments(): Promise<Payment[]> {
  const ids: string[] = (await redis(['lrange', LIST, 0, 99])) ?? [];
  return (await Promise.all(ids.map(getPayment))).filter((p): p is Payment => p !== null);
}
export async function tooMany(bucket: string, max: number) {
  const k = `cifra:rate:${bucket}`;
  const n = Number(await redis(['incr', k]));
  if (n === 1) await redis(['expire', k, 3600]);
  return n > max;
}
