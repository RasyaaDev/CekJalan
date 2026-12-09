import { useState } from 'react'
import Header from './components/Header'
import Footer from './components/Footer'
import Hero from './components/Hero'
import PetaProyek from './components/PetaProyek'
import { FormLaporan, LacakLaporan, LaporanTerbaru } from './components/Laporan'
import { Marka, Muat, StatusGaransi, Tombol } from './components/ui'
import { useData } from './lib/api'
import { LABEL_LAPORAN, teksTenggat } from './lib/format'
import { faq } from './data'

const LEGENDA = [['ok', 'Masih garansi'], ['warn', 'Hampir habis'], ['exp', 'Garansi habis'], ['unknown', 'Belum tercatat'], ['lap', 'Laporan warga']]

function PetaSection({ onPilih }) {
  return (
    <section id="peta" className="section map-section">
      <div className="wrap">
        <div className="section-heading">
          <h2>Peta proyek jalan</h2>
          <p>Pilih titik pada peta untuk melihat ruas jalan, status garansi, atau laporan warga.</p>
        </div>
        <div className="map-frame">
          <PetaProyek onPilih={onPilih} />
          <ul className="map-legend" aria-label="Legenda peta">
            {LEGENDA.map(([status, label]) => <li key={status}><Marka status={status} />{label}</li>)}
          </ul>
        </div>
      </div>
    </section>
  )
}

const TAHAP = [
  ['Tender di LPSE', 'Nilai kontrak dan pemenang tender tercatat untuk publik.', 'Panitia pengadaan'],
  ['Pekerjaan berjalan', 'Kontraktor membangun jalan sesuai isi kontrak.', 'Kontraktor'],
  ['Masa pemeliharaan', 'Kontraktor wajib memperbaiki kerusakan tanpa anggaran baru.', 'Kontraktor'],
  ['Setelah garansi habis', 'Perbaikan masuk anggaran pemeliharaan pemerintah kabupaten.', 'Dinas PU Bina Marga'],
]

function UmurKontrak() {
  return (
    <section className="section contract-section">
      <div className="wrap">
        <div className="section-heading">
          <h2>Siapa yang memperbaiki jalan?</h2>
          <p>Masa pemeliharaan dimulai saat serah terima pekerjaan. Penanggung jawab perbaikan mengikuti tahap kontraknya.</p>
        </div>
        <ol className="contract-timeline">
          {TAHAP.map(([judul, isi, penanggungJawab], i) => (
            <li key={judul}>
              <span className="step-index">{i + 1}</span>
              <h3>{judul}</h3>
              <p>{isi}</p>
              <p className="step-owner">{penanggungJawab}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

const KOLOM = ['Kontraktor', 'Proyek di Sidoarjo', 'Rusak saat garansi', 'Rata-rata perbaikan', '“Selesai” ditolak']
const BARIS_PER_HALAMAN = 10

function Rapor() {
  const { data, error, loading, ulang } = useData('/api/kontraktor')
  const [halaman, setHalaman] = useState(0)
  const baris = [...(data ?? [])].sort(
    (a, b) => Number(b.buruk) - Number(a.buruk) || b.rusak - a.rusak || a.nama.localeCompare(b.nama),
  )
  const halamanAktif = Math.min(halaman, Math.max(0, Math.ceil(baris.length / BARIS_PER_HALAMAN) - 1))
  const awal = halamanAktif * BARIS_PER_HALAMAN
  const akhir = Math.min(awal + BARIS_PER_HALAMAN, baris.length)

  return (
    <section id="rapor" className="section">
      <div className="wrap">
        <div className="section-heading">
          <h2>Rapor kontraktor</h2>
          <p>Lihat proyek yang rusak saat masih bergaransi dan berapa lama perbaikannya.</p>
        </div>
        <div className="table-frame" tabIndex={0} role="region" aria-label="Tabel rapor kontraktor">
          <table className="data-table">
            <thead>
              <tr>{KOLOM.map((judul) => <th key={judul} scope="col">{judul}</th>)}</tr>
            </thead>
            <tbody>
              {(loading || error) && <tr><td colSpan={KOLOM.length}><Muat loading={loading} error={error} onUlang={ulang} /></td></tr>}
              {data?.length === 0 && <tr><td colSpan={KOLOM.length}>Belum ada data kontraktor.</td></tr>}
              {baris.slice(awal, akhir).map((r) => (
                <tr key={r.nama} className={r.buruk ? 'row-warning' : undefined}>
                  <th scope="row">{r.nama}</th>
                  <td>{r.ruas} ruas</td>
                  <td>{r.rusak} laporan</td>
                  <td>{r.waktu == null ? '—' : `${r.waktu} hari`}</td>
                  <td>{r.ditolak} kali</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {baris.length > BARIS_PER_HALAMAN && (
          <div className="table-pagination">
            <p aria-live="polite">{awal + 1}–{akhir} dari {baris.length} kontraktor</p>
            <Tombol varian="sekunder" disabled={halamanAktif === 0} onClick={() => setHalaman(halamanAktif - 1)}>Sebelumnya</Tombol>
            <Tombol varian="sekunder" disabled={akhir === baris.length} onClick={() => setHalaman(halamanAktif + 1)}>Berikutnya</Tombol>
          </div>
        )}
      </div>
    </section>
  )
}

function UntukInstansi({ laporan }) {
  const { data, error, loading, ulang } = laporan
  return (
    <section className="section agency-section">
      <div className="wrap">
        <div className="section-heading">
          <h2>Ringkasan untuk Dinas PU Bina Marga</h2>
          <p>Daftar laporan masuk beserta status dan tenggat perbaikannya.</p>
        </div>
        <div className="table-frame" tabIndex={0} role="region" aria-label="Ringkasan laporan masuk">
          <table className="data-table">
            <thead><tr>{['Nomor', 'Ruas', 'Garansi', 'Status', 'Tenggat'].map((judul) => <th key={judul} scope="col">{judul}</th>)}</tr></thead>
            <tbody>
              {(loading || error) && <tr><td colSpan={5}><Muat loading={loading} error={error} onUlang={ulang} /></td></tr>}
              {data?.length === 0 && <tr><td colSpan={5}>Belum ada laporan masuk.</td></tr>}
              {data?.map((item) => (
                <tr key={item.kode} className={item.telat ? 'row-warning' : undefined}>
                  <th scope="row">{item.kode}</th>
                  <td>{item.ruas ?? 'Belum dicocokkan'}</td>
                  <td><StatusGaransi status={item.garansi} /></td>
                  <td>{LABEL_LAPORAN[item.status] ?? item.status}</td>
                  <td>{teksTenggat(item.tenggat_pada, item.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

function Faq() {
  return (
    <section id="faq" className="section faq-section">
      <div className="wrap faq-grid">
        <div className="section-heading"><h2>Pertanyaan umum</h2></div>
        <div className="faq-list">
          {faq.map(([pertanyaan, jawaban]) => (
            <details key={pertanyaan}>
              <summary>{pertanyaan}</summary>
              <p>{jawaban}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const [slug, setSlug] = useState(null)
  const [pelacakan, setPelacakan] = useState({ kode: '', versi: 0 })
  const [ruasLaporan, setRuasLaporan] = useState(null)
  const laporan = useData('/api/laporan?limit=4')

  function lacakKode(kode) {
    setPelacakan((sebelumnya) => ({ kode, versi: sebelumnya.versi + 1 }))
  }

  function pilihProyek(slugProyek) {
    setSlug(slugProyek)
    requestAnimationFrame(() => {
      const papan = document.getElementById('papan-hero')
      papan?.focus({ preventScroll: true })
      papan?.scrollIntoView({ block: 'center' })
    })
  }

  return (
    <div id="atas">
      <a href="#konten" className="skip-link">Ke konten utama</a>
      <Header />
      <main id="konten" tabIndex={-1}>
        <Hero slug={slug} onPilih={pilihProyek} onLapor={setRuasLaporan} />
        <PetaSection onPilih={pilihProyek} />
        <section id="laporan" className="section reports-section">
          <div className="wrap">
            <div className="section-heading">
              <h2>Laporan kerusakan jalan</h2>
              <p>Pantau laporan warga atau cari perkembangan laporan dengan nomor yang Anda terima.</p>
            </div>
            <div className="reports-grid">
              <LaporanTerbaru laporan={laporan} onLacak={lacakKode} />
              <LacakLaporan key={pelacakan.versi} kodeAwal={pelacakan.kode} onUbah={laporan.ulang} />
            </div>
          </div>
        </section>
        <FormLaporan ruas={ruasLaporan} onHapusRuas={() => setRuasLaporan(null)} onLacak={lacakKode} onKirim={laporan.ulang} />
        <Rapor />
        <UmurKontrak />
        <UntukInstansi laporan={laporan} />
        <Faq />
      </main>
      <Footer />
    </div>
  )
}
