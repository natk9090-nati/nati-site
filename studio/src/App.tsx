import { useEffect } from 'react'
import { useStore } from './store'
import TopBar from './components/TopBar'
import Dock from './components/Dock'
import Home from './components/Home'
import Editor from './components/Editor'
import BrandBoard from './components/BrandBoard'
import Panels from './components/Panels'
import Wizard from './components/Wizard'
import SizesModal from './components/SizesModal'
import PhoneModal from './components/PhoneModal'

export default function App() {
  const s = useStore()
  useEffect(() => { s.init() }, [])
  if (!s.loaded) return null
  return (
    <div className="h-full flex flex-col" dir="rtl">
      <TopBar />
      <main className="flex-1 relative min-h-0">
        {s.view === 'home' && <Home />}
        {s.view === 'editor' && <Editor />}
        {s.view === 'board' && <BrandBoard />}
        <Panels />
      </main>
      <Dock />
      {s.wizard && <Wizard />}
      {s.modal === 'sizes' && <SizesModal />}
      {s.modal === 'phone' && <PhoneModal />}
      {s.toast && (
        <div className="fixed bottom-44 sm:bottom-28 left-1/2 -translate-x-1/2 z-[80] glass px-5 py-3 text-[15px] font-medium pop">{s.toast}</div>
      )}
    </div>
  )
}
