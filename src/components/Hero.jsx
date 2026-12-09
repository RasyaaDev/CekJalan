import { useEffect, useRef, useState } from 'react'
import { useData } from '../lib/api'
import PapanProyek from './PapanProyek'
import { StatusGaransi, Tombol } from './ui'

const CONTOH = ['Pahlawan', 'Lingkar Timur']

function kataPencarian(nilai) {
  return nilai.trim().replace(/^(?:jalan|jl\.?)\s+/i, '')
}

export default function Hero({ slug, onPilih, onLapor }) {
  const [kata, setKata] = useState('')
  const [query, setQuery] = useState('')
  const jeda = useRef(null)
  const input = useRef(null)
  const path = query ? `/api/proyek?limit=8&q=${encodeURIComponent(query)}` : null
  const { data: hasil, loading, error, ulang } = useData(path)

  useEffect(() => () => clearTimeout(jeda.current), [])

  function tutup() {
    clearTimeout(jeda.current)
    setQuery('')
  }

  function ketik(nilai) {
    setKata(nilai)
    tutup()
    const q = kataPencarian(nilai)
    if (q.length >= 2) jeda.current = setTimeout(() => setQuery(q), 300)
  }

  function cari(nilai) {
    clearTimeout(jeda.current)
    const q = kataPencarian(nilai)
    setKata(nilai.trim())
    if (q && q === query && error) ulang()
    else setQuery(q)
  }

  function pilih(proyek) {
    tutup()
    setKata(proyek.ruas)
    onPilih(proyek.slug)
  }

  return (
    <section className="hero" data-enter aria-labelledby="judul-hero">
      <div className="hero-grid">
        <div className="hero-copy">
          <h1 id="judul-hero">Jalan ini masih <em>bergaransi?</em></h1>
          <p className="hero-intro">Cari ruas jalan di Kabupaten Sidoarjo untuk melihat pelaksana, nilai kontrak, dan masa garansinya.</p>
          <div className="road-search"
            onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) tutup() }}
            onKeyDown={(event) => { if (event.key === 'Escape') { tutup(); input.current?.focus() } }}>
            <form role="search" onSubmit={(event) => { event.preventDefault(); cari(kata) }}>
              <label className="search-label" htmlFor="cari">Nama jalan atau wilayah</label>
              <div className="search-box">
                <input id="cari" ref={input} value={kata} onChange={(event) => ketik(event.target.value)} placeholder="Misalnya, Jalan Pahlawan" maxLength={80} autoComplete="off" required />
                <Tombol type="submit">Cari jalan</Tombol>
              </div>
            </form>
            {query && (
              <div className="search-results" aria-label="Pencarian proyek">
                <div className="results-head">
                  <span role="status">{loading ? 'Mencari ruas…' : error ? 'Pencarian gagal' : hasil?.length ? `Hasil untuk “${query}”` : 'Ruas belum ditemukan'}</span>
                  <button type="button" onClick={() => { tutup(); input.current?.focus() }} aria-label="Tutup hasil pencarian">×</button>
                </div>
                {error && <button type="button" className="search-retry" onClick={ulang}>Coba lagi</button>}
                {hasil?.length === 0 && <p>Coba potongan nama jalan atau kecamatan lain.</p>}
                {hasil?.length > 0 && <ul aria-label="Hasil pencarian jalan">
                  {hasil.map((proyek) => (
                    <li key={proyek.slug}>
                      <button type="button" onClick={() => pilih(proyek)}>
                        <span><strong>{proyek.ruas}</strong>{proyek.lokasi && <small>{proyek.lokasi}</small>}</span>
                        <StatusGaransi status={proyek.garansi} />
                      </button>
                    </li>
                  ))}
                </ul>}
              </div>
            )}
            <div className="search-examples">
              <span>Coba</span>
              {CONTOH.map((nama) => <button type="button" key={nama} onClick={() => { cari(nama); input.current?.focus() }}>{nama}</button>)}
            </div>
          </div>
          <a className="hero-map-link" href="#peta">Semua proyek di peta <span aria-hidden="true">↓</span></a>
        </div>
        <PapanProyek slug={slug} onLapor={onLapor} />
      </div>
    </section>
  )
}
