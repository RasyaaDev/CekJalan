import { useState } from 'react'
import { divIcon } from 'leaflet'
import { MapContainer, Marker, TileLayer, Tooltip } from 'react-leaflet'

const TITIK = divIcon({ className: 'atlas-pin', iconSize: [22, 22], iconAnchor: [11, 11] })
const PUSAT = [-7.452, 112.72]

export default function PetaRuas({ proyek }) {
  const [galat, setGalat] = useState(false)
  const [percobaan, setPercobaan] = useState(0)
  const valid = Number.isFinite(proyek?.lat) && Number.isFinite(proyek?.lng)
    && Math.abs(proyek.lat) <= 90 && Math.abs(proyek.lng) <= 180
  const posisi = valid ? [proyek.lat, proyek.lng] : PUSAT

  return (
    <div className="hero-atlas" role="region" aria-label="Lokasi ruas pada peta">
      <MapContainer center={posisi} zoom={valid ? 15 : 11} scrollWheelZoom={false} className="atlas-map">
        <TileLayer key={percobaan} url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          eventHandlers={{ load: (event) => setGalat(!event.target.getContainer()?.querySelector('.leaflet-tile-loaded')) }} />
        {valid && (
          <Marker position={posisi} icon={TITIK} interactive={false} keyboard={false}>
            <Tooltip permanent direction="top" offset={[0, -15]} opacity={1} className="atlas-label">{proyek.ruas}</Tooltip>
          </Marker>
        )}
      </MapContainer>
      {valid && <div className="atlas-coords" aria-label="Koordinat ruas">{posisi[0].toFixed(4)}°, {posisi[1].toFixed(4)}°</div>}
      {proyek && !valid && <p className="atlas-coords">Koordinat ruas belum tercatat.</p>}
      {galat && <div className="atlas-error" role="status">Peta dasar belum termuat. <button onClick={() => { setGalat(false); setPercobaan((n) => n + 1) }}>Coba lagi</button></div>}
    </div>
  )
}
