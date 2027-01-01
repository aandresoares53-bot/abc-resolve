'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Hero from '@/components/Hero';
import PixModal from '@/components/PixModal';
import ReportView from '@/components/ReportView';
import { PRODUCTS, type ProductId, type Report } from '@/lib/report';
import type { City } from '@/lib/types';

const ORDER = 'cifra-pedido';
type Status = 'idle' | 'pending' | 'approved' | 'rejected' | 'unknown';

export default function Home() {
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [query, setQuery] = useState('');
  const [city, setCity] = useState<City | null>(null);
  const [options, setOptions] = useState<City[]>([]);
  const [consent, setConsent] = useState(false);
  const [demo, setDemo] = useState<{ heading: string; text: string }[] | null>(null);
  const [product, setProduct] = useState<ProductId>('combo');
  const [paying, setPaying] = useState(false);
  const [order, setOrder] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState('');
  const result = useRef<HTMLDivElement>(null);

  const person = { name, date, time: time || null, cityId: city?.id };

  useEffect(() => {
    const id = new URLSearchParams(location.search).get('pedido') ?? localStorage.getItem(ORDER);
    if (id) { setOrder(id); setStatus('pending'); }
  }, []);

  useEffect(() => {
    if (city || query.trim().length < 2) { setOptions([]); return; }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/cities?q=${encodeURIComponent(query)}`, { signal: ctrl.signal })
        .then((r) => r.json()).then((d) => setOptions(d.cities)).catch(() => {});
    }, 250);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [query, city]);

  const check = useCallback(async () => {
    const res = await fetch(`/api/payment/status?id=${order}`).catch(() => null);
    if (!res?.ok) return;
    const data = await res.json();
    if (data.report) setReport(data.report);
    setStatus(data.status);
  }, [order]);

  useEffect(() => {
    if (!order || status !== 'pending') return;
    check();
    // consulta a cada 15 s, por até 30 minutos (recarregar a página recomeça)
    let tries = 0;
    const t = setInterval(() => (++tries > 120 ? clearInterval(t) : check()), 15000);
    return () => clearInterval(t);
  }, [order, status, check]);

  function forget() {
    localStorage.removeItem(ORDER);
    history.replaceState(null, '', location.pathname);
    setOrder(''); setStatus('idle'); setReport(null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError('');
    if (!city) { setError('Escolha a cidade de nascimento na lista.'); return; }
    const res = await fetch('/api/demo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(person) }).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (!res?.ok) { setError(data?.error ?? 'Falha de conexão. Tente novamente.'); return; }
    setDemo(data.items);
    setTimeout(() => result.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  }

  function sent(id: string) {
    localStorage.setItem(ORDER, id);
    history.replaceState(null, '', `?pedido=${id}`);
    setPaying(false); setOrder(id); setStatus('pending');
    scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <main>
      <Hero />

      {status === 'pending' && (
        <div className="panel waiting no-print" role="status">
          <h2>Conferindo o seu pagamento…</h2>
          <p>A aprovação é feita por uma pessoa e pode levar alguns minutos. Guarde o endereço desta página: por ele você volta ao seu relatório.</p>
        </div>
      )}
      {(status === 'rejected' || status === 'unknown') && (
        <div className="panel no-print" role="alert">
          <h2>{status === 'rejected' ? 'Pagamento não confirmado' : 'Pedido não encontrado'}</h2>
          <p style={{ marginBottom: 12 }}>{status === 'rejected' ? 'Não localizamos o PIX. Se você pagou, entre em contato com o comprovante.' : 'Este pedido expirou ou não existe.'}</p>
          <button className="ghost" onClick={forget}>Começar de novo</button>
        </div>
      )}
      {report && (
        <>
          <ReportView report={report} />
          <button className="ghost no-print" onClick={forget}>Fazer outro mapa</button>
        </>
      )}

      {status === 'idle' && (
        <>
          <ul className="features">
            <li><span aria-hidden="true">☉</span><div><strong>Mapa Astral</strong><small>Planetas, casas, aspectos e a sua mandala</small></div></li>
            <li><span aria-hidden="true">✡</span><div><strong>Numerologia</strong><small>Os números cabalísticos do seu nome</small></div></li>
            <li><span aria-hidden="true">☽</span><div><strong>Síntese</strong><small>Onde o céu e o nome se encontram</small></div></li>
          </ul>
          <form className="panel" onSubmit={submit} onChange={() => setDemo(null)}>
            <h2>Comece pela degustação gratuita</h2>
            <label>Nome completo, como na certidão
              <input type="text" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </label>
            <div className="row">
              <label>Data de nascimento
                <input type="date" required min="1900-01-01" value={date} onChange={(e) => setDate(e.target.value)} />
              </label>
              <label>Hora de nascimento (se souber)
                <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
              </label>
            </div>
            <label>Cidade de nascimento
              <input type="text" required value={query} placeholder="Digite e escolha na lista" autoComplete="off"
                onChange={(e) => { setQuery(e.target.value); setCity(null); }} />
            </label>
            {options.length > 0 && (
              <ul className="suggestions">
                {options.map((c) => (
                  <li key={c.id}><button type="button" onClick={() => { setCity(c); setQuery(`${c.name}, ${c.region}`); setDemo(null); }}>{c.name}, {c.region}</button></li>
                ))}
              </ul>
            )}
            <label className="check">
              <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>Concordo com o uso destes dados para gerar meu mapa, conforme a <a href="/privacidade" target="_blank">política de privacidade</a>.</span>
            </label>
            {!time && <p className="lead">Sem a hora, o mapa sai sem ascendente e sem casas.</p>}
            {error && <p className="error" role="alert">{error}</p>}
            <button type="submit">✨ Ver minha degustação</button>
          </form>

          <div ref={result}>
            {demo && (
              <>
                <div className="panel">
                  <h2>Um primeiro vislumbre</h2>
                  {demo.map((i) => <div className="item" key={i.heading}><h3>{i.heading}</h3><p>{i.text}</p></div>)}
                </div>
                <div className="panel">
                  <h2>Desbloqueie a sua leitura completa</h2>
                  <div className="products">
                    {(['combo', 'mapa', 'numerologia'] as ProductId[]).map((id) => (
                      <button key={id} type="button" aria-pressed={product === id} onClick={() => setProduct(id)}>
                        {id === 'combo' && <span className="badge">Mais completo</span>}
                        <strong><span>{PRODUCTS[id].name}</span><span>{PRODUCTS[id].label}</span></strong>
                        <small>{PRODUCTS[id].description}</small>
                      </button>
                    ))}
                  </div>
                  <button onClick={() => setPaying(true)}>Continuar para o pagamento · {PRODUCTS[product].label}</button>
                </div>
              </>
            )}
          </div>
        </>
      )}

      {paying && <PixModal product={product} person={person} onSent={sent} onClose={() => setPaying(false)} />}
    </main>
  );
}
