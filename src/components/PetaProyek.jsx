import { divIcon } from 'leaflet'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import { useData } from '../lib/api'
import { StatusGaransi, Muat } from './ui'
import { LABEL_LAPORAN } from '../lib/format'

const IKON = Object.fromEntries(['ok', 'warn', 'exp', 'lap', 'unknown'].map((status) => [
  status,
  divIcon({ className: `map-marker status-${status}`, iconSize: [18, 18], iconAnchor: [9, 9], popupAnchor: [0, -11] }),
]))

export default function PetaProyek({ onPilih }) {
  const { data, error, loading, ulang } = useData('/api/peta')

  return (
    <div className="map-body">
      <MapContainer center={[-7.452, 112.72]} zoom={13} scrollWheelZoom={false} className="project-map">
        <TileLayer
          attribution='&copy; kontributor <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {data?.proyek.map((proyek) => (
          <Marker key={proyek.slug} position={proyek.posisi} icon={IKON[proyek.status] ?? IKON.unknown} title={proyek.nama}>
            <Popup>
              <strong>{proyek.nama}</strong>
              <div className="map-popup-status">
                <StatusGaransi status={proyek.status} />
                {proyek.sisa_hari > 0 && <span>{proyek.sisa_hari} hari lagi</span>}
              </div>
              <button type="button" className="text-link" onClick={() => onPilih(proyek.slug)}>Lihat rincian proyek</button>
            </Popup>
          </Marker>
        ))}
        {data?.laporan.map((laporan) => (
          <Marker key={laporan.kode} position={laporan.posisi} icon={IKON.lap} title={laporan.nama}>
            <Popup>
              <strong>{laporan.nama}</strong>
              <div className="map-popup-status"><StatusGaransi status="lap" label={LABEL_LAPORAN[laporan.status] ?? laporan.status} /></div>
              <span>{laporan.kode}</span>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      {(loading || error) && <div className="map-notice"><Muat loading={loading} error={error} onUlang={ulang} /></div>}
      {data && !data.proyek.length && !data.laporan.length && <p className="map-notice data-state" role="status">Belum ada titik proyek atau laporan.</p>}
    </div>
  )
}
