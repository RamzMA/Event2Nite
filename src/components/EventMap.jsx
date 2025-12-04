import { useEffect } from 'react';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import marker2x from 'leaflet/dist/images/marker-icon-2x.png';
import marker from 'leaflet/dist/images/marker-icon.png';
import shadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: marker2x,
  iconUrl: marker,
  shadowUrl: shadow,
});

const DEFAULT_ZOOM = 13;

function Recenter({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, zoom);
    }
  }, [center, zoom, map]);
  return null;
}

const isValidCoords = (coords) => Array.isArray(coords)
  && coords.length === 2
  && coords.every((value) => typeof value === 'number' && !Number.isNaN(value));

const EventMap = ({ coords, label = 'Event location', height = 320, zoom = DEFAULT_ZOOM, fallback = 'Map not available (no coordinates).' }) => {
  if (!isValidCoords(coords)) {
    return <p>{fallback}</p>;
  }

  const style = {
    height: typeof height === 'number' ? `${height}px` : height,
    width: '100%',
  };

  return (
    <MapContainer center={coords} zoom={zoom} style={style} scrollWheelZoom={false}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={coords}>
        <Popup>{label}</Popup>
      </Marker>
      <Recenter center={coords} zoom={zoom} />
    </MapContainer>
  );
};

export default EventMap;
