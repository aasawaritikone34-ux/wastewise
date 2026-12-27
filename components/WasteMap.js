"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

const places = [
  { name: "Wakad", position: [18.599, 73.762] },
  { name: "Hinjewadi", position: [18.591, 73.739] },
  { name: "Tathawade", position: [18.621, 73.747] },
  { name: "Baner", position: [18.559, 73.787] },
];

export default function WasteMap({ reports }) {
  const box = useRef(null);

  useEffect(() => {
    let map;
    let closed = false;

    import("leaflet").then(L => {
      if (closed) return;
      map = L.map(box.current).setView([18.59, 73.76], 13);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);

      places.forEach(p => {
        const count = reports.filter(r =>
          r.area.toLowerCase().includes(p.name.toLowerCase())
        ).length;

        L.circleMarker(p.position, { radius: 10 + Math.min(count, 10), color: "#176b45" })
          .addTo(map)
          .bindTooltip(`${p.name}: ${count} report(s)`, { permanent: true });
      });
    });

    return () => {
      closed = true;
      if (map) map.remove();
    };
  }, [reports]);

  return <div ref={box} className="relative z-0 h-96 w-full rounded-xl" />;
}