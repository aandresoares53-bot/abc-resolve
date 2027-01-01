'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { pixPayload } from '@/lib/pix';
import { PRODUCTS, type ProductId } from '@/lib/report';

export default function PixModal({ product, person, onSent, onClose }: {
  product: ProductId; person: object; onSent: (id: string) => void; onClose: () => void;
}) {
  const [code] = useState(() => 'CC' + Math.random().toString(36).slice(2, 10).toUpperCase().padEnd(8, 'X'));
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const info = PRODUCTS[product];
  const payload = pixPayload(info.price, code);

  useEffect(() => { QRCode.toDataURL(payload, { width: 460, margin: 2 }).then(setQr); }, [payload]);

  async function confirm() {
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/payment/request', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...person, product, code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onSent(data.id);
    } catch (e) {
      setError((e as Error).message || 'Falha de conexão. Tente novamente.');
      setBusy(false);
    }
  }

  return (
    <div className="modal no-print" role="dialog" aria-modal="true" aria-label="Pagamento via PIX">
      <div className="panel">
        <h2>{info.name}</h2>
        <p style={{ marginBottom: 12 }}><strong>{info.label}</strong> via PIX</p>
        {qr && <img src={qr} alt="QR Code do PIX" />}
        <p style={{ margin: '10px 0' }}>ou use o PIX copia e cola:</p>
        <textarea readOnly value={payload} aria-label="Código PIX" onFocus={(e) => e.target.select()} />
        <div className="stack">
          <button className="ghost" onClick={() => navigator.clipboard.writeText(payload).then(() => setCopied(true))}>{copied ? 'Código copiado ✓' : 'Copiar código PIX'}</button>
          {error && <p className="error" role="alert">{error}</p>}
          <button onClick={confirm} disabled={busy}>{busy ? 'Enviando…' : 'Já fiz o pagamento'}</button>
          <button className="ghost" onClick={onClose}>Cancelar</button>
        </div>
      </div>
    </div>
  );
}
