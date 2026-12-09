
"use client";

import "./AircraftDetails.css";

export default function AircraftDetails({ aircraft, onClose }) {
  if (!aircraft) return null;

  const details = [
    {
      label: "ICAO IDENTIFIER",
      value: aircraft.icao || "Unknown",
    },
    {
      label: "CALLSIGN",
      value: aircraft.callsign?.trim() || "Unknown",
    },
    {
      label: "COUNTRY",
      value: aircraft.country || "Unknown",
    },
    {
      label: "ALTITUDE",
      value: aircraft.altitude != null
        ? `${Math.round(aircraft.altitude)} m`
        : "N/A",
    },
    {
      label: "VELOCITY",
      value: aircraft.velocity != null
        ? `${Math.round(aircraft.velocity * 3.6)} km/h`
        : "N/A",
    },
    {
      label: "HEADING",
      value: aircraft.heading != null
        ? `${Math.round(aircraft.heading)}°`
        : "N/A",
    },
    {
      label: "LATITUDE",
      value: aircraft.latitude?.toFixed(5) ?? "N/A",
    },
    {
      label: "LONGITUDE",
      value: aircraft.longitude?.toFixed(5) ?? "N/A",
    },
  ];

  return (
    <div className="aircraft-details">

      <div className="details-header">
        <div>
          <span className="details-subtitle">
            FLIGHTWATCH / AIRCRAFT
          </span>

          <h2>
            {aircraft.callsign?.trim() || aircraft.icao}
          </h2>
        </div>

        <button
          className="close-btn"
          onClick={onClose}
          aria-label="Close aircraft details"
        >
          ✕
        </button>
      </div>

      <div className="aircraft-status">
        <span className="airborne">
          <span className="status-dot"></span>
          LIVE TRACKED
        </span>
      </div>

      <div className="details-grid">
        {details.map((item) => (
          <div className="detail-item" key={item.label}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </div>
        ))}
      </div>

      <div className="details-footer">
        Aircraft information provided by OpenSky Network
      </div>

    </div>
  );
}
