/** Pedidos guardados como arquivos JSON em um Vercel Blob privado. */
import { del, get, list, put } from '@vercel/blob';
import type { Input, ProductId } from './report';

export class StoreUnavailable extends Error {}

export interface Payment {
  id: string; code: string; product: ProductId; createdAt: string;
  status: 'pending' | 'approved' | 'rejected'; input: Input;
  approvedAt?: string;
}

const DAY = 86_400_000;
const PREFIX = 'payments/';
const path = (id: string) => `${PREFIX}${id}.json`;
const configured = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

// memória apenas em desenvolvimento local
const memory = new Map<string, string>();
function useMemory() {
  if (configured()) return false;
  if (process.env.NODE_ENV === 'production' && !process.env.ALLOW_MEMORY_STORE) throw new StoreUnavailable();
  return true;
}

async function guard<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (e) {
    console.error('[blob]', (e as Error).message);
    throw new StoreUnavailable();
  }
}

/** 30 dias após a aprovação; 7 dias se pendente ou recusado. */
export function expired(p: Payment, now = Date.now()) {
  return p.status === 'approved'
    ? now - Date.parse(p.approvedAt ?? p.createdAt) > 30 * DAY
    : now - Date.parse(p.createdAt) > 7 * DAY;
}

export async function savePayment(p: Payment) {
  const body = JSON.stringify(p);
  if (useMemory()) { memory.set(path(p.id), body); return; }
  await guard(() => put(path(p.id), body, { access: 'private', allowOverwrite: true, contentType: 'application/json' }));
}

async function read(name: string): Promise<Payment | null> {
  if (useMemory()) return memory.has(name) ? JSON.parse(memory.get(name)!) : null;
  return guard(async () => {
    const file = await get(name, { access: 'private', useCache: false });
    return file?.stream ? JSON.parse(await new Response(file.stream).text()) : null;
  });
}

async function remove(name: string) {
  if (useMemory()) memory.delete(name);
  else await guard(() => del(name));
}

export async function getPayment(id: string): Promise<Payment | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const p = await read(path(id));
  if (p && expired(p)) { await remove(path(id)); return null; }
  return p;
}

/** Lista os 100 pedidos mais recentes e apaga os vencidos. */
export async function listPayments(): Promise<Payment[]> {
  const files = useMemory()
    ? [...memory.keys()].map((pathname) => ({ pathname, uploadedAt: new Date() }))
    : (await guard(() => list({ prefix: PREFIX, limit: 1000 }))).blobs;
  const recent = files.sort((a, b) => +b.uploadedAt - +a.uploadedAt).slice(0, 100);
  const payments = await Promise.all(recent.map((f) => getPayment(f.pathname.slice(PREFIX.length, -'.json'.length))));
  return payments.filter((p): p is Payment => p !== null).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// limite simples por instância do servidor, contra envios repetidos
const hits = new Map<string, { n: number; since: number }>();
export function tooMany(bucket: string, max: number) {
  const now = Date.now();
  const h = hits.get(bucket);
  if (!h || now - h.since > 3_600_000) { hits.set(bucket, { n: 1, since: now }); return false; }
  return ++h.n > max;
}
