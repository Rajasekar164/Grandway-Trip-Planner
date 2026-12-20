"use client";

import { useEffect } from "react";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  Popup,
  Polyline,
  TileLayer,
  useMap,
} from "react-leaflet";
import type { ItineraryRoute, Stop } from "@/types";

interface ItineraryMapProps {
  stops: Stop[];
  selectedStopId: string | null;
  onSelectStop: (stopId: string) => void;
  route?: ItineraryRoute;
}

function createNumberedIcon(
  number: number,
  day: number,
  selected: boolean
) {
  const size = selected ? 44 : 36;

  return L.divIcon({
    className: "grandway-map-marker-wrapper",
    html: `
      <div
        class="grandway-map-marker day-${day} ${selected ? "selected" : ""}"
      >
        ${number}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function FitMapBounds({ stops }: { stops: Stop[] }) {
  const map = useMap();

  useEffect(() => {
    if (stops.length === 0) return;

    const bounds = L.latLngBounds(
      stops.map((stop) => [stop.latitude, stop.longitude])
    );

    map.fitBounds(bounds, {
      padding: [45, 45],
      maxZoom: 13,
    });
  }, [map, stops]);

  return null;
}

function FocusSelectedStop({
  stop,
}: {
  stop: Stop | undefined;
}) {
  const map = useMap();

  useEffect(() => {
    if (!stop) return;

    map.flyTo(
      [stop.latitude, stop.longitude],
      Math.max(map.getZoom(), 12),
      { duration: 0.6 }
    );
  }, [map, stop]);

  return null;
}

export default function ItineraryMap({
  stops,
  selectedStopId,
  onSelectStop,
  route,
}: ItineraryMapProps) {
  const selectedStop = stops.find(
    (stop) => stop.id === selectedStopId
  );

  const center: [number, number] =
    stops.length > 0
      ? [stops[0].latitude, stops[0].longitude]
      : [20.5937, 78.9629];

  return (
    <div className="grandway-map">
      <MapContainer
        center={center}
        zoom={7}
        scrollWheelZoom
        className="grandway-leaflet-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitMapBounds stops={stops} />

        <FocusSelectedStop stop={selectedStop} />

        {route?.legs.map((leg) => (
          <Polyline
            key={`${leg.fromStopId}-${leg.toStopId}`}
            positions={leg.coordinates}
            pathOptions={{
              color: "#176B58",
              weight: 4,
              opacity: 0.85,
            }}
          />
        ))}

        {stops.map((stop, index) => (
          <Marker
            key={stop.id}
            position={[stop.latitude, stop.longitude]}
            icon={createNumberedIcon(
              index + 1,
              stop.day,
              selectedStopId === stop.id
            )}
            eventHandlers={{
              click: () => onSelectStop(stop.id),
            }}
          >
            <Popup>
              <strong>{stop.name}</strong>
              <br />
              Day {stop.day} · {stop.time}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
