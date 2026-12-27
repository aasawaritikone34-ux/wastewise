
"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

const locations = [
  {
    name: "Wakad",
    position: [18.5975, 73.7898],
    reports: 1,
    status: "Pending",
  },
  {
    name: "Hinjewadi",
    position: [18.5913, 73.7389],
    reports: 0,
    status: "Clear",
  },
  {
    name: "Tathawade",
    position: [18.6186, 73.7509],
    reports: 0,
    status: "Clear",
  },
  {
    name: "Baner",
    position: [18.559, 73.7868],
    reports: 0,
    status: "Clear",
  },
];

const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

export default function MapView() {
  return (
    <div className="w-full h-[500px] rounded-2xl overflow-hidden border border-gray-200">
      <MapContainer
        center={[18.59, 73.77]}
        zoom={12}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {locations.map((location) => (
          <Marker
            key={location.name}
            position={location.position}
            icon={markerIcon}
          >
            <Popup>
              <strong>{location.name}, Pune</strong>
              <br />
              Reports: {location.reports}
              <br />
              Status: {location.status}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
