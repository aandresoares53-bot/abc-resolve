import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as A from 'astronomy-engine';
import { angles, buildChart, houses, norm, signOf, toUtc } from '../src/lib/astro';
import { numerology } from '../src/lib/numerology';
import { pixPayload } from '../src/lib/pix';
import { buildReport } from '../src/lib/report';
import { searchCities } from '../src/lib/cities';
import { expired, getPayment, listPayments, savePayment, type Payment } from '../src/lib/store';

const sp = searchCities('São Paulo')[0];

test('cidade e horário de verão histórico', () => {
  assert.equal(sp.region, 'SP, Brasil');
  assert.equal(toUtc('1990-01-15', '12:00', sp.tz).toISOString(), '1990-01-15T14:00:00.000Z');
  assert.equal(toUtc('1990-07-15', '12:00', sp.tz).toISOString(), '1990-07-15T15:00:00.000Z');
});

test('fuso por estado', () => {
  const zone = (q: string) => searchCities(q)[0].tz;
  assert.equal(zone('Manaus'), 'America/Manaus');
  assert.equal(zone('Fortaleza'), 'America/Fortaleza');
  assert.equal(zone('Cuiabá'), 'America/Cuiaba');
  // o Nordeste não teve horário de verão em 2005
  assert.equal(toUtc('2005-01-15', '12:00', zone('Fortaleza')).toISOString(), '2005-01-15T15:00:00.000Z');
});

test('signo solar no equinócio e em data comum', () => {
  assert.equal(signOf(buildChart('2000-03-21', '12:00', sp).planets[0].lon), 0);
  assert.equal(signOf(buildChart('1985-08-10', null, sp).planets[0].lon), 4);
});

test('ascendente está no horizonte leste e MC no meridiano', () => {
  for (const [lat, lon] of [[-23.5, -46.6], [51.5, 0], [-3, -60]]) for (let h = 0; h < 24; h += 3) {
    const when = new Date(Date.UTC(2001, 5, 10, h));
    const { asc, mc, ramc } = angles(when, lat, lon);
    const time = A.MakeTime(when);
    const horizontal = (l: number) => {
      const eqd = A.RotateVector(A.Rotation_ECT_EQD(time), new A.Vector(Math.cos(l * Math.PI / 180), Math.sin(l * Math.PI / 180), 0, time));
      const eq = A.EquatorFromVector(eqd);
      return { ...A.Horizon(time, new A.Observer(lat, lon, 0), eq.ra, eq.dec), ra: eq.ra };
    };
    const a = horizontal(asc);
    assert.ok(Math.abs(a.altitude) < 0.1, `altitude ${a.altitude}`);
    assert.ok(a.azimuth > 0 && a.azimuth < 180, `azimute ${a.azimuth}`);
    const diff = Math.abs(norm(horizontal(mc).ra * 15 - ramc + 180) - 180);
    assert.ok(diff < 0.1, `MC ${diff}`);
  }
});

test('casas em ordem e cobrindo o círculo', () => {
  const { cusps, system } = houses(new Date('1990-05-05T10:00:00Z'), -23.5, -46.6);
  assert.equal(system, 'Placidus');
  const total = cusps.reduce((s, c, i) => s + norm(cusps[(i + 1) % 12] - c), 0);
  assert.ok(Math.abs(total - 360) < 1e-6);
});

test('numerologia cabalística', () => {
  const n = numerology('Ana', '2000-01-01', 2027);
  assert.deepEqual([n.expressao, n.motivacao, n.impressao, n.destino, n.anoPessoal], [7, 2, 5, 4, 4]);
  assert.deepEqual(n.licoes, [2, 3, 4, 6, 7, 8]);
});

test('PIX termina com CRC e leva o valor', () => {
  const p = pixPayload('59.90', 'CCTESTE123');
  assert.match(p, /540559\.90/);
  assert.match(p, /6304[0-9A-F]{4}$/);
});

test('relatórios por produto, com e sem hora', () => {
  for (const product of ['numerologia', 'mapa', 'combo'] as const) for (const time of ['08:30', null]) {
    const r = buildReport({ product, name: 'Maria da Silva', date: '1990-05-05', time, city: sp }, 2027);
    assert.ok(r.sections.length);
    assert.doesNotMatch(JSON.stringify(r), /undefined|NaN/);
  }
});

test('pedidos: salva, lista e apaga os vencidos', async () => {
  const base = { code: 'CCTESTE123', product: 'combo', input: {} } as unknown as Payment;
  const fresh = { ...base, id: '11111111-1111-1111-1111-111111111111', status: 'pending', createdAt: new Date().toISOString() } as Payment;
  const old = { ...fresh, id: '22222222-2222-2222-2222-222222222222', createdAt: '2000-01-01T00:00:00.000Z' };
  await savePayment(fresh);
  await savePayment(old);
  assert.equal(expired({ ...old, status: 'approved', approvedAt: new Date().toISOString() }), false);
  assert.deepEqual((await listPayments()).map((p) => p.id), [fresh.id]);
  assert.equal(await getPayment(old.id), null);
});
