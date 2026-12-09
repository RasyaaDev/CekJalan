import { useState } from 'react'
import { kirimData, useData } from '../lib/api'
import { LABEL_LAPORAN, teksTenggat, waktuRelatif } from '../lib/format'
import { Foto, Muat, StatusGaransi, Tombol } from './ui'

export function LaporanTerbaru({ laporan, onLacak }) {
  const { data, loading, error, ulang } = laporan
  return (
    <div className="recent-reports">
      <h3>Laporan terbaru</h3>
      <Muat loading={loading} error={error} onUlang={ulang} />
      {data?.length === 0 && <p className="data-state">Belum ada laporan warga.</p>}
      {data?.length > 0 && (
        <ul className="report-list">
          {data.slice(0, 3).map((item) => (
            <li key={item.kode}>
              <Foto src={item.foto_url} alt="Foto kerusakan dari pelapor" className="report-photo" />
              <div className="report-text">
                <StatusGaransi status="lap" label={LABEL_LAPORAN[item.status] ?? item.status} />
                <h4>{item.deskripsi}</h4>
                <p>{item.ruas ?? 'Lokasi belum dicocokkan'}</p>
                <p>Dilaporkan {waktuRelatif(item.dibuat_pada)}</p>
              </div>
              <a className="text-link" href="#pelacakan" onClick={() => onLacak(item.kode)}>Lacak <span aria-hidden="true">↗</span><span className="sr-only"> {item.kode}</span></a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function BukaLagi({ laporan, onUbah }) {
  const [mengirim, setMengirim] = useState(false)
  const [galat, setGalat] = useState('')

  async function buka(event) {
    event.preventDefault()
    const nilai = new FormData(event.currentTarget)
    setMengirim(true)
    setGalat('')
    try {
      await kirimData(`/api/laporan/${encodeURIComponent(laporan.kode)}/buka-lagi`, { wa: nilai.get('wa') })
      onUbah()
    } catch (error) {
      setGalat(error.message)
    } finally {
      setMengirim(false)
    }
  }

  return (
    <details className="reopen-report">
      <summary>Perbaikan belum beres?</summary>
      <form onSubmit={buka} className="field-stack">
        <label htmlFor="wa-konfirmasi">Nomor WhatsApp pelapor</label>
        <input id="wa-konfirmasi" type="tel" name="wa" autoComplete="tel" required />
        {galat && <p className="form-error" role="alert">{galat}</p>}
        <Tombol type="submit" varian="sekunder" disabled={mengirim}>{mengirim ? 'Membuka…' : 'Buka kembali laporan'}</Tombol>
      </form>
    </details>
  )
}

export function LacakLaporan({ kodeAwal, onUbah }) {
  const [kode, setKode] = useState(kodeAwal)
  const [dicari, setDicari] = useState(kodeAwal)
  const [dibukaLagi, setDibukaLagi] = useState('')
  const { data, loading, error, ulang } = useData(dicari ? `/api/laporan/${encodeURIComponent(dicari)}` : null)

  function lacak(event) {
    event.preventDefault()
    const nomor = kode.trim().toUpperCase()
    if (!nomor) return
    setKode(nomor)
    setDibukaLagi('')
    if (nomor === dicari) ulang()
    else setDicari(nomor)
  }

  return (
    <div className="track-panel" id="pelacakan">
      <h3>Lacak laporan</h3>
      <form onSubmit={lacak} className="field-stack">
        <label htmlFor="kode-laporan">Nomor laporan</label>
        <div className="track-controls">
          <input id="kode-laporan" value={kode} onChange={(event) => setKode(event.target.value)} placeholder="CJ-XXXXXXXX" maxLength={24} autoComplete="off" required />
          <Tombol type="submit" disabled={loading}>Lacak</Tombol>
        </div>
      </form>
      {loading && <p className="data-state" role="status">Mencari laporan…</p>}
      {error && <p className="form-error" role="alert">{error.message}</p>}
      {dibukaLagi && <p className="inline-success" role="status">Laporan {dibukaLagi} dibuka kembali.</p>}
      {data && (
        <div className="track-result">
          <StatusGaransi status="lap" label={LABEL_LAPORAN[data.status] ?? data.status} />
          <h4>{data.deskripsi}</h4>
          <p>{data.ruas ?? 'Lokasi belum dicocokkan'}</p>
          <p>{teksTenggat(data.tenggat_pada, data.status)}</p>
          {data.catatan_admin && <p>{data.catatan_admin}</p>}
          {data.status === 'selesai' && (
            <BukaLagi key={data.kode} laporan={data} onUbah={() => { setDibukaLagi(data.kode); ulang(); onUbah() }} />
          )}
        </div>
      )}
    </div>
  )
}

export function FormLaporan({ ruas, onHapusRuas, onLacak, onKirim }) {
  const [lokasi, setLokasi] = useState(null)
  const [mencariLokasi, setMencariLokasi] = useState(false)
  const [galatLokasi, setGalatLokasi] = useState('')
  const [mengirim, setMengirim] = useState(false)
  const [galat, setGalat] = useState('')
  const [hasil, setHasil] = useState(null)

  function ambilLokasi() {
    setGalatLokasi('')
    if (!navigator.geolocation) {
      setGalatLokasi('Browser ini tidak menyediakan lokasi.')
      return
    }
    setMencariLokasi(true)
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      setLokasi({ lat: coords.latitude, lng: coords.longitude })
      setMencariLokasi(false)
    }, () => {
      setGalatLokasi('Lokasi belum bisa didapat. Periksa izin lokasi browser atau lanjut tanpa lokasi.')
      setMencariLokasi(false)
    }, { timeout: 10000 })
  }

  async function kirim(event) {
    event.preventDefault()
    const form = event.currentTarget
    const body = new FormData(form)
    const foto = body.get('foto')
    setGalat('')
    setHasil(null)
    if (!foto.size) body.delete('foto')
    else if (!['image/jpeg', 'image/png', 'image/webp'].includes(foto.type) || foto.size > 5 * 1024 * 1024) {
      setGalat('Pilih foto JPG, PNG, atau WebP dengan ukuran maksimal 5 MB.')
      return
    }
    if (ruas) body.set('proyek_slug', ruas.slug)
    if (lokasi) {
      body.set('lat', lokasi.lat)
      body.set('lng', lokasi.lng)
    }
    setMengirim(true)
    try {
      const laporan = await kirimData('/api/laporan', body)
      setHasil(laporan)
      form.reset()
      setLokasi(null)
      setGalatLokasi('')
      onHapusRuas()
      onKirim()
    } catch (error) {
      setGalat(error.message)
    } finally {
      setMengirim(false)
    }
  }

  return (
    <section className="section file-section" id="lapor">
      <div className="wrap file-grid">
        <div className="file-intro">
          <div className="section-heading">
            <h2>Laporkan jalan rusak</h2>
            <p>Jelaskan kerusakannya dan tambahkan foto atau lokasi jika tersedia. Simpan nomor yang muncul setelah laporan terkirim untuk melacak perbaikannya.</p>
          </div>
          <Foto src="/foto/retak.jpg" alt="Retakan panjang di permukaan jalan" className="file-photo" />
        </div>
        <form className="report-form field-stack" onSubmit={kirim}>
          <div className="field-pair">
            <div className="field-stack">
              <label htmlFor="nama-pelapor">Nama <small>(opsional)</small></label>
              <input id="nama-pelapor" name="nama" autoComplete="name" maxLength={100} />
            </div>
            <div className="field-stack">
              <label htmlFor="wa-pelapor">Nomor WhatsApp</label>
              <input id="wa-pelapor" name="wa" type="tel" autoComplete="tel" required />
            </div>
          </div>
          <label htmlFor="deskripsi">Deskripsi kerusakan</label>
          <textarea id="deskripsi" name="deskripsi" rows={3} maxLength={1000} required />
          <label htmlFor="foto-laporan">Foto kerusakan <small>(opsional)</small></label>
          <input type="file" id="foto-laporan" name="foto" accept="image/jpeg,image/png,image/webp" aria-describedby="batas-foto" />
          <p className="field-hint" id="batas-foto">JPG, PNG, atau WebP, maksimal 5 MB.</p>
          {ruas && <p className="selected-road">Ruas: <strong>{ruas.ruas}</strong> <button type="button" className="text-link" disabled={mengirim} onClick={onHapusRuas}>Hapus pilihan</button></p>}
          <div className="location-control">
            {lokasi ? (
              <><span role="status">Lokasi ditambahkan</span><button type="button" className="text-link" disabled={mengirim} onClick={() => setLokasi(null)}>Hapus lokasi</button></>
            ) : (
              <Tombol varian="sekunder" disabled={mencariLokasi || mengirim} onClick={ambilLokasi}>{mencariLokasi ? 'Mencari lokasi…' : 'Tambahkan lokasi'}</Tombol>
            )}
          </div>
          {galatLokasi && <p className="form-error" role="alert">{galatLokasi}</p>}
          {galat && <p className="form-error" role="alert">{galat}</p>}
          <Tombol type="submit" disabled={mengirim || mencariLokasi}>{mengirim ? 'Mengirim…' : 'Kirim laporan'}</Tombol>
          {hasil && (
            <div className="inline-success" role="status">
              <p>Laporan berhasil dikirim. Nomor laporan <strong>{hasil.kode}</strong>.</p>
              <a href="#pelacakan" className="text-link" onClick={() => onLacak(hasil.kode)}>Lacak laporan ini</a>
            </div>
          )}
        </form>
      </div>
    </section>
  )
}
