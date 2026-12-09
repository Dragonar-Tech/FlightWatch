
"use client";

import { useEffect, useState } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import axios from "axios";

import AircraftDetails from "./AircraftDetails";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001"
).replace(/\/$/, "");

// Flight interface
interface Flight {
  icao: string;
  callsign: string;
  country: string;
  longitude: number;
  latitude: number;
  altitude: number | null;
  velocity: number | null;
  heading: number | null;
}

// Flight history interface
interface TrackData {
  icao: string;
  path: [number, number][];
}

// Automatically move map to selected aircraft
function FlyTo({ selected }: { selected: Flight | null }) {
  const map = useMap();

  useEffect(() => {
    if (selected) {
      map.flyTo(
        [selected.latitude, selected.longitude],
        7,
        { duration: 1.2 }
      );
    }
  }, [selected, map]);

  return null;
}

export default function FlightMap({
  selected,
}: {
  selected: Flight | null;
}) {
  // Live aircraft
  const [flights, setFlights] = useState<Flight[]>([]);

  // Flight history
  const [trackData, setTrackData] = useState<TrackData | null>(null);

  // Aircraft clicked on the map
  const [clickedFlight, setClickedFlight] =
    useState<Flight | null>(null);

  // Currently selected aircraft
  const activeFlight = clickedFlight ?? selected;

  // Only display the history belonging to the selected aircraft
  const track =
    activeFlight && trackData?.icao === activeFlight.icao
      ? trackData.path
      : [];

  // Fetch live aircraft every 15 seconds
  useEffect(() => {
    let cancelled = false;

    const fetchFlights = async () => {
      try {
        const res = await axios.get(
          `${API_BASE_URL}/api/flights/live`,
          { timeout: 20000 }
        );

        if (!cancelled) {
          setFlights(
            Array.isArray(res.data) ? res.data : []
          );
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Flight fetching error:", err);
        }
      }
    };

    fetchFlights();

    const interval = setInterval(fetchFlights, 15000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  // Fetch selected aircraft history
  useEffect(() => {
    if (!activeFlight?.icao) return;

    let cancelled = false;

    const fetchTrack = async () => {
      try {
        const res = await axios.get(
          `${API_BASE_URL}/api/flights/track/${activeFlight.icao}`,
          { timeout: 15000 }
        );

        if (!cancelled) {
          setTrackData({
            icao: activeFlight.icao,
            path: Array.isArray(res.data.path)
              ? res.data.path
              : [],
          });
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Flight history error:", err);

          setTrackData({
            icao: activeFlight.icao,
            path: [],
          });
        }
      }
    };

    fetchTrack();

    return () => {
      cancelled = true;
    };
  }, [activeFlight?.icao]);

  // Generate aircraft icons
  const getIcon = (
    heading: number,
    highlighted: boolean
  ) =>
    L.divIcon({
      className: "",
      html: `
        <div style="
          font-size: ${highlighted ? 26 : 16}px;
          transform: rotate(${heading || 0}deg);
          line-height: 1;
          ${
            highlighted
              ? "filter: drop-shadow(0 0 6px #60a5fa);"
              : ""
          }
        ">
          ✈
        </div>
      `,
      iconSize: [
        highlighted ? 32 : 20,
        highlighted ? 32 : 20,
      ],
      iconAnchor: [
        highlighted ? 16 : 10,
        highlighted ? 16 : 10,
      ],
    });

  return (
    <div className="absolute inset-0">

      <div className="relative h-full w-full">

        <MapContainer
          center={[20, 78]}
          zoom={3}
          style={{
            height: "100%",
            width: "100%",
          }}
          zoomControl={false}
        >

          {/* Map tiles */}
          <TileLayer
            className="flightwatch-dark-tiles"
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="© OpenStreetMap contributors"
          />

          {/* Focus selected aircraft */}
          <FlyTo selected={activeFlight} />

          {/* Aircraft historical path */}
          {track.length > 1 && (
            <Polyline
              positions={track}
              pathOptions={{
                color: "#60a5fa",
                weight: 2,
                opacity: 0.7,
              }}
            />
          )}

          {/* Aircraft markers */}
          {flights.map((f) => (
            <Marker
              key={f.icao}
              position={[f.latitude, f.longitude]}
              icon={getIcon(
                f.heading ?? 0,
                activeFlight?.icao === f.icao
              )}
              eventHandlers={{
                click: () => setClickedFlight(f),
              }}
            >
              <Popup>
                <div className="text-xs font-mono">

                  <p className="font-bold text-sm mb-1">
                    {f.callsign?.trim() || "Unknown"}
                  </p>

                  <p>ICAO: {f.icao}</p>
                  <p>Country: {f.country}</p>

                  <p>
                    Altitude:{" "}
                    {f.altitude != null
                      ? `${Math.round(f.altitude)}m`
                      : "—"}
                  </p>

                  <p>
                    Speed:{" "}
                    {f.velocity != null
                      ? `${Math.round(f.velocity * 3.6)} km/h`
                      : "—"}
                  </p>

                  <p>
                    Heading:{" "}
                    {f.heading != null
                      ? `${Math.round(f.heading)}°`
                      : "—"}
                  </p>

                </div>
              </Popup>
            </Marker>
          ))}

        </MapContainer>

        {/* Aircraft details panel */}
        {clickedFlight && (
          <AircraftDetails
            aircraft={clickedFlight}
            onClose={() => setClickedFlight(null)}
          />
        )}

      </div>
    </div>
  );
}
