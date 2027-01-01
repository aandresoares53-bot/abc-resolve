'use client';
import { useCallback, useEffect, useState } from 'react';
import { PRODUCTS, type ProductId } from '@/lib/report';

interface Row { id: string; code: string; name: string; product: ProductId; status: string; createdAt: string; }
const LABEL: Record<string, string> = { pending: 'Aguardando', approved: 'Aprovado', rejected: 'Recusado' };

export default function Admin() {
  const [input, setInput] = useState('');
  const [token, setToken] = useState('');
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/payments', { headers: { 'x-admin-token': token } });
    const data = await res.json();
    setError(res.ok ? '' : data.error);
    setRows(res.ok ? data.payments : []);
    if (res.status === 401) setToken('');
  }, [token]);

  useEffect(() => { setToken(sessionStorage.getItem('cifra-admin') ?? ''); }, []);
  useEffect(() => {
    if (!token) return;
    load();
  }, [token, load]);

  async function decide(id: string, action: string) {
    await fetch('/api/admin/payments', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-token': token }, body: JSON.stringify({ id, action }) });
    load();
  }

  return (
    <main>
      <h2>Pagamentos</h2>
      {token && <button className="ghost" style={{ marginBottom: 16 }} onClick={load}>Atualizar lista</button>}
      {!token && (
        <form className="panel" onSubmit={(e) => { e.preventDefault(); sessionStorage.setItem('cifra-admin', input); setToken(input); }}>
          <label>Senha de administrador<input type="password" value={input} onChange={(e) => setInput(e.target.value)} /></label>
          <button>Entrar</button>
        </form>
      )}
      {error && <p className="error">{error}</p>}
      {token && rows.length === 0 && !error && <p>Nenhum pedido.</p>}
      {rows.map((r) => (
        <div className="panel" key={r.id}>
          <h3>{r.name}</h3>
          <p>{PRODUCTS[r.product].name} · {PRODUCTS[r.product].label}<br />Código {r.code} · {new Date(r.createdAt).toLocaleString('pt-BR')}<br /><strong>{LABEL[r.status]}</strong></p>
          <div className="stack">
            {r.status !== 'approved' && <button onClick={() => confirm(`O PIX de ${r.name} caiu na conta?`) && decide(r.id, 'approved')}>Aprovar</button>}
            {r.status === 'pending' && <button className="ghost" onClick={() => decide(r.id, 'rejected')}>Recusar</button>}
          </div>
        </div>
      ))}
    </main>
  );
}
