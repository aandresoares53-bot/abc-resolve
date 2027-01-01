import type { Metadata, Viewport } from 'next';
import { Cinzel_Decorative, Cormorant_Garamond } from 'next/font/google';
import Sky from '@/components/Sky';
import './globals.css';

const title = Cinzel_Decorative({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-title' });
const body = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '700'], style: ['normal', 'italic'], variable: '--font-body' });

export const metadata: Metadata = {
  title: 'Cifra Celeste — Mapa Astral e Numerologia Cabalística',
  description: 'O que o céu e o seu nome revelam sobre você. Degustação gratuita de mapa astral e numerologia cabalística.',
  openGraph: { title: 'Cifra Celeste', description: 'O que o céu e o seu nome revelam sobre você.', locale: 'pt_BR', type: 'website' },
};
export const viewport: Viewport = { themeColor: '#0a0d24' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${title.variable} ${body.variable}`}>
      <body>
        <Sky />
        {children}
        <footer className="no-print">
          <p className="zodiac" aria-hidden="true">{'♈♉♊♋♌♍♎♏♐♑♒♓'.split('').map((g) => g + '\uFE0E').join('')}</p>
          <strong>CIFRA CELESTE</strong>
          <p>Conteúdo para autoconhecimento e reflexão. Não substitui orientação médica, psicológica, jurídica ou financeira.</p>
          <a href="/privacidade">Privacidade</a>
        </footer>
      </body>
    </html>
  );
}
