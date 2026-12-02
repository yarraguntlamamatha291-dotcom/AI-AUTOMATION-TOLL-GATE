
import React, { useEffect, useState } from "react";
import API from "../services/api";

function AiDetectionHistory() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    try {
      const response = await API.get(
        "/transactions/ai-detection-history"
      );
      setTransactions(response.data.transactions || []);
    } catch (error) {
      console.error("AI Detection history error:", error);
    } finally {
      setLoading(false);
    }
  };

  const updatePayment = async (id, status) => {
    try {
      await API.patch(`/transactions/${id}/payment`, {
        paymentStatus: status
      });

      alert(`Payment updated to ${status}!`);
      fetchHistory();
    } catch (error) {
      console.error("Payment update error:", error);
      alert("Payment update failed!");
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  if (loading) {
    return <h3>Loading AI Detection History...</h3>;
  }

  return (
    <div style={{ padding: "20px", color: "white" }}>
      <h2>AI Detection History</h2>

      <h3>Total AI Detection Transactions: {transactions.length}</h3>

      <div style={{ overflowX: "auto" }}>
        <table style={{
          width: "100%",
          borderCollapse: "collapse",
          marginTop: "20px"
        }}>
          <thead>
            <tr>
              {[
                "Vehicle Number",
                "Vehicle Type",
                "Amount",
                "Payment",
                "Gate",
                "Date",
                "Action"
              ].map((heading) => (
                <th key={heading} style={{
                  padding: "12px",
                  borderBottom: "1px solid #888"
                }}>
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
                <td style={{ padding: "12px" }}>₹{item.tollAmount}</td>
                <td style={{ padding: "12px" }}>{item.paymentStatus}</td>
                <td style={{ padding: "12px" }}>{item.gateStatus}</td>
                <td style={{ padding: "12px" }}>
                  {new Date(item.createdAt).toLocaleString()}
                </td>
                <td style={{ padding: "12px" }}>
                  {item.paymentStatus === "Pending" && (
                    <>
                      <button
                        onClick={() => updatePayment(item._id, "Success")}
                        style={{
                          padding: "7px",
                          marginRight: "5px",
                          background: "#16a34a",
                          color: "white",
                          border: "none",
                          borderRadius: "5px",
                          cursor: "pointer"
                        }}
                      >
                        Pay Success
                      </button>

                      <button
                        onClick={() => updatePayment(item._id, "Failed")}
                        style={{
                          padding: "7px",
                          background: "#dc2626",
                          color: "white",
                          border: "none",
                          borderRadius: "5px",
                          cursor: "pointer"
                        }}
                      >
                        Pay Failed
                      </button>
                    </>
                  )}

                  {item.paymentStatus !== "Pending" && (
                    <span>Completed</span>
                  )}
                </td>
              </tr>
            ))}

            {transactions.length === 0 && (
              <tr>
                <td colSpan="7" style={{
                  padding: "20px",
                  textAlign: "center"
                }}>
                  No AI Detection transactions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AiDetectionHistory;

