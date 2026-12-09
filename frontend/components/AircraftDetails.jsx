
import React from "react";
import "./AircraftDetails.css";

function AircraftDetails({ aircraft, onClose }) {
  if (!aircraft) return null;

  const details = [
    ["Callsign", aircraft.callsign?.trim() || "Unknown"],
    ["ICAO24", aircraft.icao24 || "Unknown"],
    ["Origin Country", aircraft.origin_country || "Unknown"],
    ["Latitude", aircraft.latitude ?? "N/A"],
    ["Longitude", aircraft.longitude ?? "N/A"],
    ["Altitude", aircraft.baro_altitude != null
      ? `${Math.round(aircraft.baro_altitude)} m`
      : "N/A"],
    ["Velocity", aircraft.velocity != null
      ? `${Math.round(aircraft.velocity * 3.6)} km/h`
      : "N/A"],
    ["Heading", aircraft.true_track != null
      ? `${Math.round(aircraft.true_track)}°`
      : "N/A"],
    ["Vertical Rate", aircraft.vertical_rate != null
      ? `${aircraft.vertical_rate.toFixed(2)} m/s`
      : "N/A"],
    ["On Ground", aircraft.on_ground ? "Yes" : "No"]
  ];

  return (
    <div className="aircraft-details">
      <div className="details-header">
        <div>
          <h2>Aircraft Details</h2>
          <p>{aircraft.callsign?.trim() || aircraft.icao24}</p>
        </div>

        <button onClick={onClose} className="close-btn">
          ✕
        </button>
      </div>

      <div className="aircraft-status">
        <span className={aircraft.on_ground ? "ground" : "airborne"}>
          {aircraft.on_ground ? "On Ground" : "Airborne"}
        </span>
      </div>

      <div className="details-grid">
        {details.map(([label, value]) => (
          <div className="detail-item" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AircraftDetails;
