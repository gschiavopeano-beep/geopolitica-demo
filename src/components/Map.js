import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { useEffect } from 'react'
import L from 'leaflet'

// Fix marker icon path for leaflet with Next.js
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

export default function Map({ items = [], onSelect }){
  // center on Europe by default
  const center = [48.8566, 2.3522]
  return (
    <MapContainer center={center} zoom={3} style={{height:'100%',width:'100%'}}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {items.map(it => (
        it.loc && <Marker key={it.id} position={[it.loc.lat, it.loc.lon]} eventHandlers={{ click: ()=> onSelect && onSelect(it) }}>
          <Popup>
            <b>{it.title}</b><br />{it.source}<br /><a href={it.link} target="_blank" rel="noreferrer">Fonte</a>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
