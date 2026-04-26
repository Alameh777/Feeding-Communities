import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Link } from 'react-router-dom';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const foodIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

export default function SurplusMap({ items = [], center = [36.7372, 3.0865], userLocation = null }) {
  return (
    <MapContainer center={center} zoom={13} style={{ height: '450px', width: '100%', borderRadius: '12px' }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>'
      />

      {userLocation && (
        <>
          <Marker position={[userLocation.lat, userLocation.lng]}>
            <Popup>Your location</Popup>
          </Marker>
          <Circle
            center={[userLocation.lat, userLocation.lng]}
            radius={15000}
            pathOptions={{ color: 'blue', fillOpacity: 0.05 }}
          />
        </>
      )}

      {items.map((item) =>
        item.lat && item.lng ? (
          <Marker key={item.id} position={[item.lat, item.lng]} icon={foodIcon}>
            <Popup>
              <div className="min-w-[180px]">
                <p className="font-bold text-green-700">{item.title}</p>
                <p className="text-sm text-gray-600">{item.restaurant?.name}</p>
                <p className="text-sm">{item.quantity} {item.unit}</p>
                <p className="text-xs text-red-500">Expires: {new Date(item.expiry_time).toLocaleString()}</p>
                <Link to={`/surplus/${item.id}`} className="text-xs text-blue-600 underline mt-1 block">View & Claim</Link>
              </div>
            </Popup>
          </Marker>
        ) : null
      )}
    </MapContainer>
  );
}
