import { createHash, timingSafeEqual } from 'crypto';

const hash = (s: string) => createHash('sha256').update(s).digest();
export function isAdmin(req: Request) {
  const expected = process.env.ADMIN_TOKEN;
  const got = req.headers.get('x-admin-token') ?? '';
  return !!expected && timingSafeEqual(hash(got), hash(expected));
}
