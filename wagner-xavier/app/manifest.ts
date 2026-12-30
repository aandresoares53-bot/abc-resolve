import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/', name: 'Wagner Xavier — Hero Performance', short_name: 'Hero Performance',
    description: 'Seus treinos, evolução e contato com o seu treinador.',
    start_url: '/login', scope: '/', display: 'standalone', lang: 'pt-BR',
    background_color: '#ffffff', theme_color: '#05286f',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
