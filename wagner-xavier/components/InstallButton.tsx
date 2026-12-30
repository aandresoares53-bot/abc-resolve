'use client'
import { useEffect, useState } from 'react'

export default function InstallButton({ className = 'btn w-full' }: { className?: string }) {
  const [prompt, setPrompt] = useState<any>(null)
  const [ios, setIos] = useState(false)
  const [help, setHelp] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) return
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent))
    const w = window as any
    const sync = () => setPrompt(w.__installPrompt ?? null)
    sync()
    window.addEventListener('installable', sync)
    return () => window.removeEventListener('installable', sync)
  }, [])

  if (!prompt && !ios) return null
  return (
    <div>
      <button type="button" className={className} onClick={async () => {
        if (!prompt) return setHelp(!help)
        await prompt.prompt()
        ;(window as any).__installPrompt = null
        setPrompt(null)
      }}>Instalar aplicativo</button>
      {help && <p className="mt-2 rounded-lg bg-slate-100 p-2 text-xs text-slate-700">No iPhone/iPad: toque em Compartilhar e depois em “Adicionar à Tela de Início”.</p>}
    </div>
  )
}
