import './globals.css'
import type { Metadata, Viewport } from 'next'
import { Montserrat } from 'next/font/google'

const font = Montserrat({ subsets: ['latin'], variable: '--font-sans' })

export const metadata: Metadata = {
  title: { default: 'Wagner Xavier — Hero Performance', template: '%s — Hero Performance' },
  description: 'Consultoria on-line, Personal Trainer, Personal Fight e o método Hero Performance, com Wagner Xavier (CREF 070416-G/SP).',
  applicationName: 'Hero Performance',
  icons: { icon: '/icons/favicon-64.png', apple: '/icons/apple-180.png' },
  appleWebApp: { capable: true, title: 'Hero Performance', statusBarStyle: 'default' },
}
export const viewport: Viewport = { themeColor: '#05286f', viewportFit: 'cover', width: 'device-width', initialScale: 1 }

const pwa = `addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__installPrompt=e;dispatchEvent(new Event('installable'))});
if('serviceWorker' in navigator){addEventListener('load',function(){navigator.serviceWorker.register('/sw.js')})}`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={font.variable}>
      <body className="font-sans">
        {children}
        <script dangerouslySetInnerHTML={{ __html: pwa }} />
      </body>
    </html>
  )
}
