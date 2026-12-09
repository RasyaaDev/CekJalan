import { useState } from 'react'

const LABEL_STATUS = { ok: 'Masih garansi', warn: 'Hampir habis', exp: 'Garansi habis', lap: 'Laporan warga' }

export function Marka({ status }) {
  return <span className={`status-dot status-${status ?? 'unknown'}`} aria-hidden="true" />
}

export function StatusGaransi({ status, label }) {
  return (
    <span className={`status-pill status-${status ?? 'unknown'}`}>
      <Marka status={status} />
      {label ?? LABEL_STATUS[status] ?? 'Garansi belum tercatat'}
    </span>
  )
}

export function Tombol({ href, children, className = '', varian = 'utama', type = 'button', ...props }) {
  const gaya = `button button--${varian} ${className}`
  if (href) return <a href={href} className={gaya} {...props}>{children}</a>
  return <button type={type} className={gaya} {...props}>{children}</button>
}

export function Foto({ src, alt, className = '', eager = false }) {
  const [gagal, setGagal] = useState(null)
  if (!src || gagal === src) return <div className={`photo-fallback ${className}`} aria-hidden="true" />
  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      onError={() => setGagal(src)}
      className={`photo ${className}`}
    />
  )
}

export function Muat({ loading, error, onUlang }) {
  if (loading) return <p className="data-state" role="status">Memuat data…</p>
  if (!error) return null
  return (
    <div className="data-state">
      <p role="alert">Data belum bisa dimuat.</p>
      <button type="button" onClick={onUlang} className="text-link">Coba lagi</button>
    </div>
  )
}

export function Merek() {
  return (
    <a className="brand" href="#atas" aria-label="CekJalan Sidoarjo, ke beranda">
      <span className="brand-mark" aria-hidden="true"><span /></span>
      <span>CekJalan<small>Sidoarjo</small></span>
    </a>
  )
}
