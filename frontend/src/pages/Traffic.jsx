
import React, { useEffect, useState } from "react";
import API from "../services/api";

function Traffic() {
  const [traffic, setTraffic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTraffic = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/traffic");
      setTraffic(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load traffic prediction."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTraffic();
  }, []);

  if (loading) {
    return <p>Loading traffic prediction...</p>;
  }

  if (error) {
    return (
      <section className="page-section">
        <h2>Traffic Prediction</h2>
        <p style={{ color: "#ff7777" }}>{error}</p>
        <button onClick={fetchTraffic}>Retry</button>
      </section>
    );
  }

  return (
    <section className="page-section">
      <h2>AI Traffic Prediction</h2>
      <p>Traffic analysis based on stored toll transactions.</p>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Vehicles Today</h3>
          <h2>{traffic.totalVehiclesToday}</h2>
        </div>

        <div className="stat-card">
          <h3>Current Traffic Count</h3>
          <h2>{traffic.currentTrafficCount}</h2>
        </div>

        <div className="stat-card">
          <h3>Traffic Level</h3>
          <h2>{traffic.trafficLevel}</h2>
        </div>

        <div className="stat-card">
          <h3>Busiest Hour</h3>
          <h2>{traffic.busiestHour}</h2>
        </div>
      </div>

      <div className="stat-card">
        <h3>Traffic Recommendation</h3>
        <p>{traffic.recommendation}</p>
      </div>

      <div className="stat-card">
        <h3>Hourly Vehicle Traffic</h3>

        {traffic.hourlyTraffic.map((count, hour) => (
          <p key={hour}>
            {String(hour).padStart(2, "0")}:00 — {count} vehicles
          </p>
        ))}
      </div>

      <button onClick={fetchTraffic}>
        Refresh Traffic Data
      </button>

      <p style={{ fontSize: "12px", color: "#9aacc9" }}>
        Prediction method: Rule-based estimate using transaction history.
      </p>
    </section>
  );
}

export default Traffic;
