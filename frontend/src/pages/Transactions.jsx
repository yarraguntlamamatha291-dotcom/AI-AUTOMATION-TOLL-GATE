import React, { useEffect, useState } from "react";
import API from "../services/api";

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = async () => {
    try {
      const response = await API.get("/transactions");
      setTransactions(response.data.transactions || []);
    } catch (error) {
      console.error(error);
      alert("Unable to load transactions.");
    } finally {
      setLoading(false);
    }
  };

  const updatePayment = async (id, paymentStatus) => {
    try {
      const response = await API.patch(
        `/transactions/${id}/payment`,
        { paymentStatus }
      );

      alert(response.data.message);
      fetchTransactions();
    } catch (error) {
      alert(error.response?.data?.message || "Payment update failed.");
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  return (
    <div style={{ padding: "30px", color: "#fff", background: "#111827", minHeight: "100vh" }}>
      <h1>Transactions</h1>
      <p>AI Toll Management System</p>
      <h2>Toll Transaction History</h2>
      <h3>Total Transactions: {transactions.length}</h3>

      {loading ? (
        <p>Loading transactions...</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", background: "#1f2937" }}>
            <thead>
              <tr>
                {["Vehicle Number", "Type", "Toll Amount", "Payment", "Gate", "Update Payment"].map((heading) => (
                  <th key={heading} style={{ padding: "14px", borderBottom: "1px solid #4b5563", textAlign: "left" }}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction._id}>
                  <td style={{ padding: "14px" }}>{transaction.vehicleNumber}</td>
                  <td style={{ padding: "14px" }}>{transaction.vehicleType}</td>
                  <td style={{ padding: "14px" }}>₹{transaction.tollAmount}</td>
                  <td style={{ padding: "14px" }}>{transaction.paymentStatus}</td>
                  <td style={{ padding: "14px" }}>{transaction.gateStatus}</td>
                  <td style={{ padding: "14px" }}>
                    {transaction.paymentStatus === "Pending" ? (
                      <>
                        <button onClick={() => updatePayment(transaction._id, "Success")}>
                          Pay Success
                        </button>
                        {" "}
                        <button onClick={() => updatePayment(transaction._id, "Failed")}>
                          Failed
                        </button>
                      </>
                    ) : (
                      <span>Updated</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}