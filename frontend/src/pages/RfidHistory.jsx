
import React, { useEffect, useState } from "react";
import API from "../services/api";

function RfidHistory() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRfidHistory = async () => {
    try {
      const response = await API.get("/transactions/rfid-history");
      setTransactions(response.data.transactions || []);
    } catch (error) {
      console.error("RFID history error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRfidHistory();
  }, []);

  if (loading) {
    return <h3>Loading RFID History...</h3>;
  }

  return (
    <div style={{ padding: "20px", color: "white" }}>
      <h2>RFID Transaction History</h2>

      <h3>Total RFID Transactions: {transactions.length}</h3>

      <div style={{ overflowX: "auto" }}>
        <table style={{
          width: "100%",
          borderCollapse: "collapse",
          marginTop: "20px"
        }}>
          <thead>
            <tr>
              {["Vehicle Number", "Vehicle Type", "RFID Tag", "Amount", "Payment", "Gate", "Date"].map((heading) => (
                <th key={heading} style={{ padding: "12px", borderBottom: "1px solid #888" }}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {transactions.map((item) => (
              <tr key={item._id}>
                <td style={{ padding: "12px" }}>{item.vehicleNumber}</td>
                <td style={{ padding: "12px" }}>{item.vehicleType}</td>
                <td style={{ padding: "12px" }}>{item.rfidTagId || "-"}</td>
                <td style={{ padding: "12px" }}>₹{item.tollAmount}</td>
                <td style={{ padding: "12px" }}>{item.paymentStatus}</td>
                <td style={{ padding: "12px" }}>{item.gateStatus}</td>
                <td style={{ padding: "12px" }}>
                  {new Date(item.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}

            {transactions.length === 0 && (
              <tr>
                <td colSpan="7" style={{ padding: "20px", textAlign: "center" }}>
                  No RFID transactions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default RfidHistory;
