function crc16(str: string) {
  let crc = 0xffff;
  for (const ch of str) {
    crc ^= ch.charCodeAt(0) << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}
const emv = (id: string, v: string) => `${id}${String(v.length).padStart(2, '0')}${v}`;

/** Mesma chave PIX usada no Tarot Online; pode ser trocada pela variável NEXT_PUBLIC_PIX_KEY. */
export const PIX_KEY = process.env.NEXT_PUBLIC_PIX_KEY || '19228408820';

export function pixPayload(amount: string, txid: string, key = PIX_KEY) {
  const payload = emv('00', '01') + emv('26', emv('00', 'BR.GOV.BCB.PIX') + emv('01', key))
    + emv('52', '0000') + emv('53', '986') + emv('54', amount) + emv('58', 'BR')
    + emv('59', 'Cifra Celeste') + emv('60', 'SAO PAULO') + emv('62', emv('05', txid)) + '6304';
  return payload + crc16(payload);
}
