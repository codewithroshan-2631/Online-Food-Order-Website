import { useEffect } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';

const icon = (emoji) => L.divIcon({ html: `<div style="font-size:28px;line-height:28px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))">${emoji}</div>`, className: '', iconSize: [30, 30], iconAnchor: [15, 28] });

function Fit({ points }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 1) map.fitBounds(points, { padding: [40, 40], maxZoom: 16 });
    else if (points.length === 1) map.setView(points[0], 15);
  }, [map, JSON.stringify(points)]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

// Only renders markers for coordinates that really exist - never invents a position.
export default function MapView({ restaurant, customer, partner }) {
  const items = [
    restaurant?.lat != null && { pos: [restaurant.lat, restaurant.lng], emoji: '🍳', label: 'Restaurant' },
    customer?.lat != null && { pos: [customer.lat, customer.lng], emoji: '🏠', label: 'Delivery address' },
    partner?.lat != null && { pos: [partner.lat, partner.lng], emoji: '🛵', label: 'Delivery partner (live GPS)' },
  ].filter(Boolean);
  if (!items.length) return null;
  return (
    <MapContainer center={items[0].pos} zoom={14} scrollWheelZoom={false} style={{ height: '100%', minHeight: 280 }}>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {items.map((i) => <Marker key={i.label} position={i.pos} icon={icon(i.emoji)}><Popup>{i.label}</Popup></Marker>)}
      <Fit points={items.map((i) => i.pos)} />
    </MapContainer>
  );
}
