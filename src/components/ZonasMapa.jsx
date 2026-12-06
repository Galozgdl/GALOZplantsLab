import { useEffect } from "react";
import { MapContainer, TileLayer, Polygon, CircleMarker, Tooltip, useMap, useMapEvents } from "react-leaflet";

function Clics({ onPick }) {
  useMapEvents({ click: (e) => onPick([e.latlng.lat, e.latlng.lng]) });
  return null;
}

function Volar({ punto }) {
  const map = useMap();
  useEffect(() => {
    if (punto) map.flyTo(punto, Math.max(map.getZoom(), 12), { duration: 0.8 });
  }, [punto, map]);
  return null;
}

export default function ZonasMapa({ zonas, punto, zona, onPick }) {
  return (
    <MapContainer center={[20.64, -103.35]} zoom={10} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {zonas.map((z) => (
        <Polygon
          key={z.id}
          positions={z.poligono}
          pathOptions={{ color: z.color, weight: zona?.id === z.id ? 3 : 1.5, fillOpacity: zona?.id === z.id ? 0.35 : 0.15 }}
          eventHandlers={{ click: (e) => onPick([e.latlng.lat, e.latlng.lng]) }}
        >
          <Tooltip sticky>{z.nombre}</Tooltip>
        </Polygon>
      ))}
      {punto && <CircleMarker center={punto} radius={9} pathOptions={{ color: "#8B3A1F", fillColor: "#8B3A1F", fillOpacity: 0.9 }} />}
      <Clics onPick={onPick} />
      <Volar punto={punto} />
    </MapContainer>
  );
}
