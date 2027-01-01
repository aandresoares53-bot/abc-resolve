import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Cifra Celeste — Mapa Astral e Numerologia Cabalística',
  description: 'O que o céu e o seu nome revelam sobre você. Degustação gratuita de mapa astral e numerologia cabalística.',
  openGraph: { title: 'Cifra Celeste', description: 'O que o céu e o seu nome revelam sobre você.', locale: 'pt_BR', type: 'website' },
};
export const viewport: Viewport = { themeColor: '#0a0d24' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        {children}
        <footer className="no-print">
          <strong>CIFRA CELESTE</strong>
          <p>Conteúdo para autoconhecimento e reflexão. Não substitui orientação médica, psicológica, jurídica ou financeira.</p>
          <a href="/privacidade">Privacidade</a>
        </footer>
      </body>
    </html>
  );
}
