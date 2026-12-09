import { useState } from 'react'
import { Merek, Tombol } from './ui'

const MENU = [
  ['Peta proyek', '#peta'],
  ['Lacak laporan', '#laporan'],
  ['Rapor kontraktor', '#rapor'],
]

export default function Header() {
  const [buka, setBuka] = useState(false)

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Merek />
        <button
          type="button"
          className="menu-toggle"
          onClick={() => setBuka(!buka)}
          aria-expanded={buka}
          aria-controls="site-nav"
        >
          {buka ? 'Tutup' : 'Menu'}
        </button>
        <nav id="site-nav" className="site-nav" data-open={buka} aria-label="Navigasi utama">
          {MENU.map(([label, href]) => <a key={href} href={href} onClick={() => setBuka(false)}>{label}</a>)}
          <Tombol href="#lapor" onClick={() => setBuka(false)}>Lapor kerusakan <span aria-hidden="true">↗</span></Tombol>
        </nav>
      </div>
    </header>
  )
}
