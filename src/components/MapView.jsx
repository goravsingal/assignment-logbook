import { useEffect } from 'react'
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'

const ICON_COLORS = {
  current: '#22c55e',
  pickup: '#3b82f6',
  dropoff: '#ef4444',
  fuel: '#f97316',
  rest: '#6b7280',
}

const ICON_LABELS = {
  current: 'Start',
  pickup: 'Pickup',
  dropoff: 'Dropoff',
  fuel: 'Fuel',
  rest: 'Rest',
}

function createIcon(color) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="25" height="41" viewBox="0 0 25 41">
    <path d="M12.5 0C5.6 0 0 5.6 0 12.5c0 2.4.7 4.7 1.9 6.6L12.5 41l10.6-21.9c1.2-1.9 1.9-4.2 1.9-6.6C25 5.6 19.4 0 12.5 0z" fill="${color}" stroke="#fff" stroke-width="1.5"/>
    <circle cx="12.5" cy="12.5" r="5" fill="#fff"/>
  </svg>`
  return L.divIcon({
    html: svg,
    className: '',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [0, -35],
  })
}

function FitBounds({ polyline, stops }) {
  const map = useMap()
  useEffect(() => {
    const points = [
      ...polyline,
      ...stops.map((s) => [s.lat, s.lon]),
    ]
    if (points.length > 0) {
      map.fitBounds(points, { padding: [30, 30] })
    }
  }, [map, polyline, stops])
  return null
}

export default function MapView({ route }) {
  const { polyline, stops } = route

  if (!polyline || polyline.length === 0) {
    return <div className="h-64 flex items-center justify-center text-gray-400">No route data</div>
  }

  return (
    <MapContainer
      center={polyline[0]}
      zoom={6}
      className="h-96 w-full rounded-lg z-0"
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Polyline positions={polyline} color="#3b82f6" weight={4} opacity={0.8} />
      <FitBounds polyline={polyline} stops={stops} />
      {stops.map((stop, i) => (
        <Marker
          key={i}
          position={[stop.lat, stop.lon]}
          icon={createIcon(ICON_COLORS[stop.type] || '#6b7280')}
        >
          <Popup>
            <strong>{ICON_LABELS[stop.type] || stop.type}</strong>
            <br />
            {stop.label}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
