import type { Metadata } from 'next'
import './globals.css'
import { Providers } from './providers'

export const metadata: Metadata = {
  title: 'Wagner Xavier | Personal Training',
  description: 'Sistema de consultoria de treinos personalizados com Wagner Xavier Personal Trainer',
  icons: { icon: '/favicon.ico' }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-dark-950 text-white antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
