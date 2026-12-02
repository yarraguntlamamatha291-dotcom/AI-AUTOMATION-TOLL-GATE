
import React, { useEffect, useState } from "react";
import API from "../services/api";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

import {
  IndianRupee,
  Car,
  Activity,
  CheckCircle,
  Clock,
  RefreshCw,
  TrendingUp,
  Wallet,
  ScanLine
} from "lucide-react";

function Analytics() {

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH TRANSACTIONS FROM BACKEND
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/transactions");
      const data = response.data;

      setTransactions(
        Array.isArray(data)
          ? data
          : data.transactions || []
      );

    } catch (err) {
      console.error("Analytics error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load transactions"
      );

    } finally {
      setLoading(false);
    }
  };

  // LOAD DATA WHEN PAGE OPENS
  useEffect(() => {
    fetchTransactions();
  }, []);

  // SUCCESSFUL PAYMENTS
  const successfulPayments = transactions.filter((t) =>
    String(t.paymentStatus || t.payment || "")
      .toLowerCase()
      .includes("success")
  );

  // PENDING PAYMENTS
  const pendingPayments = transactions.filter((t) =>
    String(t.paymentStatus || t.payment || "")
      .toLowerCase()
      .includes("pending")
  );

  // TOTAL REVENUE
  const totalRevenue = successfulPayments.reduce(
    (total, t) =>
      total + Number(t.tollAmount || t.amount || 0),
    0
  );

  const totalTransactions = transactions.length;

  // VEHICLE STATISTICS
  const vehicleData = [
    {
      name: "Cars",
      value: transactions.filter(
        (t) => String(t.vehicleType || "").toLowerCase() === "car"
      ).length
    },
    {
      name: "Bikes",
      value: transactions.filter(
        (t) => String(t.vehicleType || "").toLowerCase() === "bike"
      ).length
    },
    {
      name: "Trucks",
      value: transactions.filter(
        (t) => String(t.vehicleType || "").toLowerCase() === "truck"
      ).length
    },
    {
      name: "Other",
      value: transactions.filter(
        (t) =>
          !["car", "bike", "truck"].includes(
            String(t.vehicleType || "").toLowerCase()
          )
      ).length
    }
  ].filter((item) => item.value > 0);

  // PAYMENT STATISTICS
  const paymentData = [
    {
      name: "Success",
      value: successfulPayments.length
    },
    {
      name: "Pending",
      value: pendingPayments.length
    },
    {
      name: "Other",
      value:
        totalTransactions -
        successfulPayments.length -
        pendingPayments.length
    }
  ].filter((item) => item.value > 0);

  const colors = ["#16c784", "#f5a623", "#64748b"];

  const chartText = {
    fill: "#9baecb",
    fontSize: 12
  };

  // CARD STYLE
  const cardStyle = {
    background: "linear-gradient(145deg, #172944, #101d32)",
    border: "1px solid #263b58",
    borderRadius: "16px",
    padding: "22px",
    minWidth: "190px",
    flex: "1",
    boxShadow: "0 8px 25px rgba(0,0,0,0.18)"
  };

  // PANEL STYLE
  const panelStyle = {
    background: "#14243b",
    border: "1px solid #263b58",
    borderRadius: "16px",
    padding: "22px",
    minWidth: 0
  };

  // ICON STYLE
  const iconStyle = {
    width: "46px",
    height: "46px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#203c5e",
    color: "#39bfff"
  };

  // TABLE HEADER STYLE
  const thStyle = {
    padding: "15px",
    textAlign: "left",
    color: "#9baecb",
    borderBottom: "1px solid #2b405d",
    whiteSpace: "nowrap"
  };

  // TABLE CELL STYLE
  const tdStyle = {
    padding: "15px",
    borderBottom: "1px solid #263b58",
    color: "#d8e5f5",
    whiteSpace: "nowrap"
  };

  // LOADING SCREEN
  if (loading) {
    return (
      <div
        style={{
          background: "#0b1729",
          minHeight: "100vh",
          padding: "40px",
          color: "white"
        }}
      >
        <h2>Loading Analytics...</h2>

        <p style={{ color: "#9baecb" }}>
          Connecting to toll management database.
        </p>
      </div>
    );
  }

  // ERROR SCREEN
  if (error) {
    return (
      <div
        style={{
          background: "#0b1729",
          minHeight: "100vh",
          padding: "40px",
          color: "white"
        }}
      >
        <h2>Analytics Connection Error</h2>

        <p style={{ color: "#ff7777" }}>
          {error}
        </p>

        <button
          onClick={fetchTransactions}
          style={{
            padding: "12px 20px",
            background: "#168cff",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer"
          }}
        >
          <RefreshCw size={15} /> Retry
        </button>
      </div>
    );
  }

  // MAIN ANALYTICS PAGE
  return (
    <div
      style={{
        background: "#0b1729",
        minHeight: "100vh",
        padding: "25px",
        color: "#ffffff",
        fontFamily: "Arial, sans-serif"
      }}
    >

      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px"
        }}
      >
        <div>
          <p
            style={{
              color: "#38bdf8",
              fontSize: "12px",
              letterSpacing: "2px",
              fontWeight: "bold"
            }}
          >
            AI TOLL MANAGEMENT SYSTEM
          </p>

          <h1 style={{ margin: "8px 0", fontSize: "28px" }}>
            Analytics Overview
          </h1>

          <p style={{ color: "#9baecb", margin: 0 }}>
            Monitor revenue, vehicles and payment performance
          </p>
        </div>

        <button
          onClick={fetchTransactions}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "9px",
            padding: "12px 18px",
            background: "#168cff",
            color: "white",
            border: "none",
            borderRadius: "9px",
            cursor: "pointer",
            fontWeight: "bold"
          }}
        >
          <RefreshCw size={17} />
          Refresh Data
        </button>
      </div>

      {/* STATISTICS CARDS */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: "18px",
          marginTop: "30px"
        }}
      >

        {/* TOTAL TRANSACTIONS */}
        <div style={cardStyle}>
          <div style={iconStyle}>
            <Activity size={23} />
          </div>

          <p style={{ color: "#9baecb", marginBottom: "8px" }}>
            Total Transactions
          </p>

          <h1 style={{ fontSize: "30px", margin: 0 }}>
            {totalTransactions}
          </h1>

          <p style={{ color: "#38bdf8", fontSize: "12px" }}>
            <TrendingUp size={13} /> Database records
          </p>
        </div>

        {/* TOTAL REVENUE */}
        <div style={cardStyle}>
          <div style={{ ...iconStyle, color: "#16c784" }}>
            <IndianRupee size={23} />
          </div>

          <p style={{ color: "#9baecb", marginBottom: "8px" }}>
            Total Revenue
          </p>

          <h1 style={{ fontSize: "30px", margin: 0 }}>
            ₹{totalRevenue.toLocaleString("en-IN")}
          </h1>

          <p style={{ color: "#16c784", fontSize: "12px" }}>
            Successful payment revenue
          </p>
        </div>

        {/* SUCCESSFUL PAYMENTS */}
        <div style={cardStyle}>
          <div style={{ ...iconStyle, color: "#16c784" }}>
            <CheckCircle size={23} />
          </div>

          <p style={{ color: "#9baecb", marginBottom: "8px" }}>
            Successful Payments
          </p>

          <h1
            style={{
              fontSize: "30px",
              margin: 0,
              color: "#16c784"
            }}
          >
            {successfulPayments.length}
          </h1>

          <p style={{ color: "#16c784", fontSize: "12px" }}>
            Payment completed
          </p>
        </div>

        {/* PENDING PAYMENTS */}
        <div style={cardStyle}>
          <div style={{ ...iconStyle, color: "#f5a623" }}>
            <Clock size={23} />
          </div>

          <p style={{ color: "#9baecb", marginBottom: "8px" }}>
            Pending Payments
          </p>

          <h1
            style={{
              fontSize: "30px",
              margin: 0,
              color: "#f5a623"
            }}
          >
            {pendingPayments.length}
          </h1>

          <p style={{ color: "#f5a623", fontSize: "12px" }}>
            Awaiting payment
          </p>
        </div>

      </div>

      {/* CHARTS */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "20px",
          marginTop: "25px"
        }}
      >

        {/* VEHICLE STATISTICS */}
        <div style={panelStyle}>
          <h2 style={{ fontSize: "18px" }}>
            <Car size={19} color="#38bdf8" /> Vehicle Statistics
          </h2>

          <p style={{ color: "#9baecb", fontSize: "13px" }}>
            Vehicle distribution by type
          </p>

          {vehicleData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={vehicleData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#263b58"
                />

                <XAxis dataKey="name" tick={chartText} />

                <YAxis
                  tick={chartText}
                  allowDecimals={false}
                />

                <Tooltip
                  contentStyle={{
                    background: "#172944",
                    border: "1px solid #38516f",
                    borderRadius: "8px",
                    color: "#ffffff"
                  }}
                />

                <Bar
                  dataKey="value"
                  fill="#168cff"
                  radius={[7, 7, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ color: "#9baecb", padding: "60px 0" }}>
              No vehicle data available.
            </p>
          )}
        </div>

        {/* PAYMENT STATISTICS */}
        <div style={panelStyle}>
          <h2 style={{ fontSize: "18px" }}>
            <Wallet size={19} color="#16c784" /> Payment Statistics
          </h2>

          <p style={{ color: "#9baecb", fontSize: "13px" }}>
            Payment success and pending status
          </p>

          {paymentData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={paymentData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  innerRadius={55}
                  paddingAngle={4}
                  label
                >
                  {paymentData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={colors[index % colors.length]}
                    />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    background: "#172944",
                    border: "1px solid #38516f",
                    borderRadius: "8px",
                    color: "#ffffff"
                  }}
                />

                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ color: "#9baecb", padding: "60px 0" }}>
              No payment data available.
            </p>
          )}
        </div>

      </div>

      {/* RECENT TRANSACTIONS TABLE */}
      <div style={{ ...panelStyle, marginTop: "25px" }}>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap"
          }}
        >
          <div>
            <h2 style={{ fontSize: "19px" }}>
              <ScanLine size={20} color="#38bdf8" /> Recent Transactions
            </h2>

            <p style={{ color: "#9baecb", fontSize: "13px" }}>
              Latest 10 toll transactions from MongoDB
            </p>
          </div>

          <span
            style={{
              background: "#203c5e",
              color: "#38bdf8",
              padding: "7px 13px",
              borderRadius: "20px",
              fontSize: "12px"
            }}
          >
            {totalTransactions} Records
          </span>
        </div>

        <div style={{ overflowX: "auto", marginTop: "18px" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              textAlign: "left"
            }}
          >
            <thead>
              <tr>
                {[
                  "Vehicle Number",
                  "Vehicle Type",
                  "Toll Amount",
                  "Payment Status",
                  "Gate Status"
                ].map((heading) => (
                  <th key={heading} style={thStyle}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {transactions.slice(0, 10).map((t, index) => {

                const payment = String(
                  t.paymentStatus || t.payment || "-"
                );

                const gate = String(
                  t.gateStatus || t.gate || "-"
                );

                const isSuccess = payment
                  .toLowerCase()
                  .includes("success");

                const isOpen = gate
                  .toLowerCase()
                  .includes("open");

                return (
                  <tr key={t._id || index}>
                    <td style={tdStyle}>
                      <strong>
                        {t.vehicleNumber || "-"}
                      </strong>
                    </td>

                    <td style={tdStyle}>
                      {t.vehicleType || "-"}
                    </td>

                    <td style={tdStyle}>
                      ₹{t.tollAmount || t.amount || 0}
                    </td>

                    <td style={tdStyle}>
                      <span
                        style={{
                          background: isSuccess
                            ? "rgba(22,199,132,0.15)"
                            : "rgba(245,166,35,0.15)",
                          color: isSuccess
                            ? "#16c784"
                            : "#f5a623",
                          padding: "6px 11px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: "bold"
                        }}
                      >
                        {payment}
                      </span>
                    </td>

                    <td style={tdStyle}>
                      <span
                        style={{
                          background: isOpen
                            ? "rgba(22,199,132,0.15)"
                            : "rgba(245,166,35,0.15)",
                          color: isOpen
                            ? "#16c784"
                            : "#f5a623",
                          padding: "6px 11px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: "bold"
                        }}
                      >
                        {gate}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {transactions.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    style={{
                      ...tdStyle,
                      textAlign: "center"
                    }}
                  >
                    No transactions available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* FOOTER */}
      <div
        style={{
          textAlign: "center",
          color: "#7187a5",
          fontSize: "12px",
          padding: "25px 0 5px"
        }}
      >
        AI AUTOMATION TOLL GATE | Analytics Management System
      </div>

    </div>
  );
}

export default Analytics;
