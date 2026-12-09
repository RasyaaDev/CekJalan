import { useData } from '../lib/api'
import { rupiah, tanggal } from '../lib/format'
import { Muat, StatusGaransi } from './ui'
import PetaRuas from './PetaRuas'

function Garansi({ proyek }) {
  const { akhir_garansi: akhir, selesai_pada: mulai, sisa_hari: sisa, garansi } = proyek
  const durasi = (Date.parse(akhir) - Date.parse(mulai)) / 86_400_000
  const adaDurasi = durasi > 0 && Number.isFinite(sisa)
  const keterangan = garansi === 'exp' ? 'Berakhir' : 'Sampai'
  return (
    <div className="warranty">
      <StatusGaransi status={garansi} />
      {akhir && <p>{keterangan} {tanggal(akhir)}</p>}
      {adaDurasi && <progress max={durasi} value={Math.min(durasi, Math.max(0, durasi - sisa))}
        aria-label="Masa garansi yang telah berlalu" aria-valuetext={garansi === 'exp' ? 'Garansi berakhir' : `Tersisa ${sisa} hari`} />}
      {(garansi === 'ok' || garansi === 'warn') && Number.isFinite(sisa) && <small>{sisa === 0 ? 'Berakhir hari ini' : `Tersisa ${sisa} hari`}</small>}
    </div>
  )
}

export default function PapanProyek({ slug, onLapor }) {
  const { data, error, loading, ulang } = useData(slug ? `/api/proyek/${encodeURIComponent(slug)}` : '/api/proyek?limit=1')
  const proyek = slug ? data : data?.[0]

  return (
    <>
      {loading ? <div className="hero-atlas" aria-hidden="true" /> : <PetaRuas key={proyek?.slug ?? 'wilayah'} proyek={proyek} />}
      <article id="papan-hero" tabIndex={-1} className="project-board" aria-labelledby="judul-papan">
        <div className="wrap project-board-body">
          <div className="project-ident">
            <p id="judul-papan">Papan proyek</p>
            {proyek && <><h2>{proyek.ruas}</h2>{proyek.lokasi && <p className="project-location">{proyek.lokasi}</p>}</>}
          </div>
          <Muat loading={loading} error={error} onUlang={ulang} />
          {!loading && !error && !proyek && <p className="data-state">Belum ada proyek tercatat.</p>}
          {proyek && (
            <>
              <dl className="project-metrics">
                <div><dt>Pelaksana</dt><dd>{proyek.pelaksana ?? 'Belum tercatat'}</dd></div>
                <div className="project-value"><dt>Nilai kontrak</dt><dd>{rupiah(proyek.nilai_kontrak)}</dd></div>
              </dl>
              <Garansi proyek={proyek} />
              <details className="project-details">
                <summary>Rincian kontrak</summary>
                <dl>
                  {proyek.tahun_anggaran && <div><dt>Tahun anggaran</dt><dd>{proyek.tahun_anggaran}</dd></div>}
                  <div><dt>Sumber dana</dt><dd>{proyek.sumber_dana ?? 'Belum tercatat'}</dd></div>
                  <div><dt>Selesai dikerjakan</dt><dd>{tanggal(proyek.selesai_pada)}</dd></div>
                  <div><dt>Masa pemeliharaan</dt><dd>{proyek.masa_pemeliharaan_bulan == null ? 'Belum tercatat' : `${proyek.masa_pemeliharaan_bulan} bulan`}</dd></div>
                </dl>
                {/^https?:\/\//i.test(proyek.sumber_url ?? '') && <a className="text-link" href={proyek.sumber_url} target="_blank" rel="noreferrer">Buka sumber pengadaan ↗</a>}
                <a className="text-link" href="#lapor" onClick={() => onLapor(proyek)}>Laporkan ruas ini</a>
              </details>
            </>
          )}
        </div>
      </article>
    </>
  )
}
