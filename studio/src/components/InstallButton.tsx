import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
let saved: PromptEvent | null = null
const subs = new Set<() => void>()
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  saved = e as PromptEvent
  subs.forEach((f) => f())
})
window.addEventListener('appinstalled', () => { saved = null; subs.forEach((f) => f()) })

/** shows "install as an app" when the browser allows it */
export default function InstallButton() {
  const [, force] = useState(0)
  useEffect(() => {
    const f = () => force((n) => n + 1)
    subs.add(f)
    return () => { subs.delete(f) }
  }, [])
  const standalone = window.matchMedia('(display-mode: standalone)').matches
  if (!saved || standalone) return null
  return (
    <button className="btn-grad !py-1.5 !text-sm" onClick={async () => {
      const ev = saved
      if (!ev) return
      await ev.prompt()
      await ev.userChoice
      saved = null
      force((n) => n + 1)
    }}>
      <Download size={16} /> התקנה כאפליקציה
    </button>
  )
}
