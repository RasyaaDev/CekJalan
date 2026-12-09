import { Merek } from './ui'

const TAUTAN = [
  ['Peta proyek', '#peta'],
  ['Lacak laporan', '#laporan'],
  ['Rapor kontraktor', '#rapor'],
  ['Tentang data', '#faq'],
]

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div><Merek /><p>Informasi proyek jalan Kabupaten Sidoarjo.</p></div>
        <nav aria-label="Navigasi kaki halaman">
          {TAUTAN.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
        </nav>
      </div>
      <div className="wrap footer-meta">
        <p>Sumber kontrak: LPSE Kabupaten Sidoarjo</p>
        <p>© {new Date().getFullYear()} CekJalan · Dibuat untuk warga Sidoarjo</p>
      </div>
    </footer>
  )
}
