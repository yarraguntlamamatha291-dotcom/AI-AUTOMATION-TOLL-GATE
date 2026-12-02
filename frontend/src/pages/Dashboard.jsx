
import React, { useEffect, useState } from "react";
import API from "../services/api";

import Analytics from "./Analytics";
import Transactions from "./Transactions";
import Traffic from "./Traffic";
import RfidHistory from "./RfidHistory";
import AiDetectionHistory from "./AiDetectionHistory";
import {
  LayoutDashboard,
  Car,
  History,
  ScanLine,
  BarChart3,
  Settings,
  LogOut,
  RefreshCw,
  Upload,
  Building2,
  Trash2,
  Plus,
  Activity,
  IndianRupee,
  CheckCircle
} from "lucide-react";

const styles = {
  app: {
    display: "flex",
    minHeight: "100vh",
    background: "#f3f6fb",
    color: "#172033",
    fontFamily: "Arial, sans-serif"
  },
  sidebar: {
    width: "245px",
    minWidth: "245px",
    background: "#102a56",
    color: "white",
    minHeight: "100vh",
    padding: "22px 14px",
    boxSizing: "border-box"
  },
  logo: {
    fontSize: "19px",
    fontWeight: "bold",
    padding: "8px 10px 25px"
  },
  menuButton: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "13px 12px",
    marginBottom: "6px",
    border: "none",
    borderRadius: "8px",
    color: "white",
    background: "transparent",
    cursor: "pointer",
    textAlign: "left",
    fontSize: "14px"
  },
  activeMenu: {
    background: "#2563eb"
  },
  main: {
    flex: 1,
    minWidth: 0,
    padding: "25px",
    boxSizing: "border-box"
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    flexWrap: "wrap",
    marginBottom: "25px"
  },
  heading: {
    margin: 0,
    fontSize: "25px",
    color: "#172033"
  },
  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "18px",
    marginBottom: "25px"
  },
  card: {
    background: "white",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)"
  },
  cardLabel: {
    color: "#64748b",
    fontSize: "14px",
    marginBottom: "12px"
  },
  cardValue: {
    fontSize: "27px",
    fontWeight: "bold",
    color: "#102a56"
  },
  panel: {
    background: "white",
    padding: "22px",
    borderRadius: "12px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
    marginBottom: "20px"
  },
  button: {
    border: "none",
    borderRadius: "7px",
    padding: "10px 15px",
    background: "#2563eb",
    color: "white",
    cursor: "pointer",
    fontWeight: "600",
    display: "inline-flex",
    alignItems: "center",
    gap: "7px"
  },
  input: {
    width: "100%",
    padding: "11px",
    border: "1px solid #cbd5e1",
    borderRadius: "7px",
    boxSizing: "border-box",
    marginTop: "6px",
    marginBottom: "14px"
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "650px"
  },
  th: {
    textAlign: "left",
    padding: "12px",
    background: "#eff4fb",
    color: "#334155",
    fontSize: "13px"
  },
  td: {
    padding: "12px",
    borderBottom: "1px solid #e5e7eb",
    fontSize: "14px"
  },
  smallButton: {
    border: "none",
    borderRadius: "6px",
    padding: "7px 10px",
    cursor: "pointer",
    marginRight: "6px",
    marginBottom: "4px"
  }
};

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong";

function Dashboard() {
  const [activePage, setActivePage] = useState("Dashboard");

  const [vehicles, setVehicles] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [plazas, setPlazas] = useState([]);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [vehicleForm, setVehicleForm] = useState({
    vehicleNumber: "",
    vehicleType: "Car",
    ownerName: ""
  });
  const [registerMessage, setRegisterMessage] = useState("");
  const [rfidForm, setRfidForm] = useState({
  vehicleNumber: "",
  rfidTagId: ""
});

const [rfidMessage, setRfidMessage] = useState("");
const [scanTagId, setScanTagId] = useState("");
const [scanMessage, setScanMessage] = useState("");

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [scannerResult, setScannerResult] = useState("");

  const [showPlazaForm, setShowPlazaForm] = useState(false);
  const [plazaForm, setPlazaForm] = useState({
    plazaName: "",
    plazaCode: "",
    location: "",
    numberOfLanes: 2
  });
  const [plazaMessage, setPlazaMessage] = useState("");

  // Fetch vehicles and transactions
  const fetchData = async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const [vehicleResponse, transactionResponse] =
        await Promise.all([
          API.get("/vehicles"),
          API.get("/transactions")
        ]);

      setVehicles(
        vehicleResponse.data?.vehicles ||
        vehicleResponse.data?.data ||
        []
      );

      setTransactions(
        transactionResponse.data?.transactions ||
        transactionResponse.data?.data ||
        []
      );
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  // Fetch toll plazas
  const fetchPlazas = async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const response = await API.get("/plazas");

      setPlazas(
        response.data?.plazas ||
        response.data?.data ||
        []
      );
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (activePage === "Multiple Toll Plazas") {
      fetchPlazas();
    }
  }, [activePage]);

  // Register vehicle

const handleDeleteVehicle = async (id) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this vehicle?"
  );

  if (!confirmed) return;

  try {
    await API.delete(`/vehicles/${id}`);

    alert("Vehicle deleted successfully!");
    fetchData();
  } catch (error) {
    alert(getErrorMessage(error));
  }
};

  const handleRegisterVehicle = async (event) => {
    event.preventDefault();

    try {
      setRegisterMessage("");

      await API.post("/vehicles/register", vehicleForm);

      setRegisterMessage("Vehicle registered successfully!");

      setVehicleForm({
        vehicleNumber: "",
        vehicleType: "Car",
        ownerName: ""
      });

      setShowVehicleForm(false);
      fetchData();
    } catch (error) {
      setRegisterMessage(getErrorMessage(error));
    }
  };
// Assign RFID tag to vehicle
const handleAssignRfid = async (event) => {
  event.preventDefault();

  try {
    setRfidMessage("");

    await API.post("/vehicles/assign-rfid", {
      vehicleNumber: rfidForm.vehicleNumber.toUpperCase(),
      rfidTagId: rfidForm.rfidTagId.toUpperCase()
    });

    setRfidMessage("RFID tag assigned successfully!");

    setRfidForm({
      vehicleNumber: "",
      rfidTagId: ""
    });

    fetchData();
  } catch (error) {
    setRfidMessage(getErrorMessage(error));
  }
};
// Simulate RFID Scan
const handleRfidScan = async (event) => {
  event.preventDefault();

  try {
    setScanMessage("");

    const response = await API.post("/transactions/rfid", {
      rfidTagId: scanTagId.toUpperCase()
    });

    setScanMessage(response.data.message || "RFID scan successful!");

    setScanTagId("");
    fetchData();
  } catch (error) {
    setScanMessage(getErrorMessage(error));
  }
};
  // Select vehicle image
  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    setScannerResult("");
  };

  // Analyze uploaded vehicle image using OCR
  const handleAnalyzeVehicle = async () => {
    if (!selectedImage) {
      setScannerResult("Please select a vehicle image first.");
      return;
    }

    try {
      setAnalyzing(true);
      setScannerResult("Analyzing image. Please wait...");

      const formData = new FormData();
      formData.append("image", selectedImage);

      const response = await API.post(
        "/detection/frame",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        }
      );

      const result = response.data || {};

      const plateNumber = (
        result.detectedPlate ||
        result.candidatePlateText ||
        result.vehicleNumber ||
        result.plateNumber ||
        ""
      )
        .toString()
        .toUpperCase()
        .replace(/\s/g, "");

      const platePattern =
        /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{4}$/;

      if (!plateNumber || !platePattern.test(plateNumber)) {
        setScannerResult(
          "Image analyzed, but no valid vehicle number plate was recognized. Please upload a clearer image."
        );
        return;
      }

      await API.post("/vehicles/find-or-register", {
        vehicleNumber: plateNumber,
        vehicleType: "Car",
        ownerName: "Unknown"
      });
      await API.post("/transactions", {
  vehicleNumber: plateNumber,
  vehicleType: "Car",
  paymentStatus: "Pending",
  transactionType: "AI Detection"
});

     

      setScannerResult(
        `Vehicle detected successfully: ${plateNumber}. Vehicle record checked and toll transaction created.`
      );

      fetchData();
    } catch (error) {
      setScannerResult(getErrorMessage(error));
    } finally {
      setAnalyzing(false);
    }
  };

  // Create a toll plaza
  const handleCreatePlaza = async (event) => {
    event.preventDefault();

    try {
      setPlazaMessage("");

      await API.post("/plazas", {
        ...plazaForm,
        numberOfLanes: Number(plazaForm.numberOfLanes)
      });

      setPlazaMessage("Toll plaza registered successfully!");

      setPlazaForm({
        plazaName: "",
        plazaCode: "",
        location: "",
        numberOfLanes: 2
      });

      setShowPlazaForm(false);
      fetchPlazas();
    } catch (error) {
      setPlazaMessage(getErrorMessage(error));
    }
  };

  // Activate or deactivate a toll plaza
  const handlePlazaStatus = async (plaza) => {
    try {
      const newStatus =
        plaza.status === "Active" ? "Inactive" : "Active";

      await API.patch(`/plazas/${plaza._id}/status`, {
        status: newStatus
      });

      fetchPlazas();
    } catch (error) {
      alert(getErrorMessage(error));
    }
  };

  // Delete a toll plaza
  const handleDeletePlaza = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this toll plaza?"
    );

    if (!confirmed) return;

    try {
      await API.delete(`/plazas/${id}`);
      setPlazaMessage("Toll plaza deleted successfully.");
      fetchPlazas();
    } catch (error) {
      setPlazaMessage(getErrorMessage(error));
    }
  };

  const totalRevenue = transactions
    .filter((item) => item.paymentStatus === "Success")
    .reduce(
      (total, item) => total + Number(item.tollAmount || 0),
      0
    );

  const successfulPayments = transactions.filter(
    (item) => item.paymentStatus === "Success"
  ).length;

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Vehicles", icon: Car },
    { name: "Transactions", icon: History },
    { name: "RFID History", icon: History },
    { name: "AI Detection History", icon: ScanLine },
    { name: "AI Detection", icon: ScanLine },
    { name: "Analytics", icon: BarChart3 },
    { name: "Traffic Prediction", icon: Activity },
    { name: "Multiple Toll Plazas", icon: Building2 },
    { name: "Settings", icon: Settings }
  ];

  // Dashboard home page
  const renderDashboard = () => (
    <>
      <div style={styles.cardGrid}>
        <div style={styles.card}>
          <div style={styles.cardLabel}>Total Vehicles</div>
          <div style={styles.cardValue}>{vehicles.length}</div>
          <Car color="#2563eb" size={22} />
        </div>

        <div style={styles.card}>
          <div style={styles.cardLabel}>Total Revenue</div>
          <div style={styles.cardValue}>₹{totalRevenue}</div>
          <IndianRupee color="#16a34a" size={22} />
        </div>

        <div style={styles.card}>
          <div style={styles.cardLabel}>Total Transactions</div>
          <div style={styles.cardValue}>{transactions.length}</div>
          <History color="#7c3aed" size={22} />
        </div>

        <div style={styles.card}>
          <div style={styles.cardLabel}>Successful Payments</div>
          <div style={styles.cardValue}>{successfulPayments}</div>
          <CheckCircle color="#16a34a" size={22} />
        </div>
      </div>

      <div style={styles.panel}>
        <h3>Welcome to AI Automated Toll Gate</h3>
        <p>
          Manage vehicles, toll transactions, AI number plate detection,
          traffic prediction and multiple toll plazas from one dashboard.
        </p>
        <button style={styles.button} onClick={fetchData}>
          <RefreshCw size={16} /> Refresh Dashboard
        </button>
      </div>

      <div style={styles.panel}>
        <h3>Recent Transactions</h3>

        {transactions.length === 0 ? (
          <p>No transactions available.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Vehicle Number</th>
                  <th style={styles.th}>Vehicle Type</th>
                  <th style={styles.th}>Toll Amount</th>
                  <th style={styles.th}>Payment</th>
                  <th style={styles.th}>Gate</th>
                </tr>
              </thead>

              <tbody>
                {transactions.slice(0, 5).map((item) => (
                  <tr key={item._id}>
                    <td style={styles.td}>{item.vehicleNumber}</td>
                    <td style={styles.td}>{item.vehicleType}</td>
                    <td style={styles.td}>₹{item.tollAmount}</td>
                    <td style={styles.td}>{item.paymentStatus}</td>
                    <td style={styles.td}>{item.gateStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );

  // Vehicles page with RFID details
  const renderVehicles = () => (
    <div style={styles.panel}>
      <div style={styles.header}>
        <h3>Registered Vehicles</h3>

        <button
          style={styles.button}
          onClick={() => setShowVehicleForm(!showVehicleForm)}
        >
          <Plus size={16} /> Add Vehicle
        </button>
      </div>

      {showVehicleForm && (
        <form onSubmit={handleRegisterVehicle}>
          <label>Vehicle Number</label>
          <input
            style={styles.input}
            value={vehicleForm.vehicleNumber}
            onChange={(e) =>
              setVehicleForm({
                ...vehicleForm,
                vehicleNumber: e.target.value
              })
            }
            placeholder="Example: KA01AB1234"
            required
          />

          <label>Vehicle Type</label>
          <select
            style={styles.input}
            value={vehicleForm.vehicleType}
            onChange={(e) =>
              setVehicleForm({
                ...vehicleForm,
                vehicleType: e.target.value
              })
            }
          >
            <option>Bike</option>
            <option>Car</option>
            <option>Bus</option>
            <option>Truck</option>
          </select>

          <label>Owner Name</label>
          <input
            style={styles.input}
            value={vehicleForm.ownerName}
            onChange={(e) =>
              setVehicleForm({
                ...vehicleForm,
                ownerName: e.target.value
              })
            }
            placeholder="Enter owner name"
            required
          />

          <button style={styles.button} type="submit">
            Register Vehicle
          </button>
        </form>
      )}

      {registerMessage && <p>{registerMessage}</p>}

<div style={{ marginTop: "25px", padding: "18px", border: "1px solid #dbeafe", borderRadius: "10px" }}>
  <h3>Assign RFID Tag</h3>

  <form onSubmit={handleAssignRfid}>
    <label>Vehicle Number</label>
    <input
      style={styles.input}
      value={rfidForm.vehicleNumber}
      onChange={(e) =>
        setRfidForm({
          ...rfidForm,
          vehicleNumber: e.target.value
        })
      }
      placeholder="Example: NT43X0629"
      required
    />

    <label>RFID Tag ID</label>
    <input
      style={styles.input}
      value={rfidForm.rfidTagId}
      onChange={(e) =>
        setRfidForm({
          ...rfidForm,
          rfidTagId: e.target.value
        })
      }
      placeholder="Example: RFID3001"
      required
    />

    <button style={styles.button} type="submit">
      Assign RFID
    </button>
  </form>

  {rfidMessage && <p>{rfidMessage}</p>}
</div>
<div style={{
  marginTop: "25px",
  padding: "18px",
  border: "1px solid #dbeafe",
  borderRadius: "10px"
}}>
  <h3>Simulate RFID Scan</h3>

  <form onSubmit={handleRfidScan}>
    <label>RFID Tag ID</label>

    <input
      style={styles.input}
      value={scanTagId}
      onChange={(e) => setScanTagId(e.target.value)}
      placeholder="Example: RFID3001"
      required
    />

    <button style={styles.button} type="submit">
      Scan RFID
    </button>
  </form>

  {scanMessage && <p>{scanMessage}</p>}
</div>

      <div style={{ overflowX: "auto", marginTop: "20px" }}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Vehicle Number</th>
              <th style={styles.th}>Vehicle Type</th>
              <th style={styles.th}>Owner Name</th>
              <th style={styles.th}>RFID Tag ID</th>
              <th style={styles.th}>RFID Status</th>
              <th style={styles.th}>Action</th>
            </tr>
          </thead>

          <tbody>
            {vehicles.length === 0 ? (
              <tr>
                <td style={styles.td} colSpan="6">
                  No registered vehicles found.
                </td>
              </tr>
            ) : (
              vehicles.map((vehicle) => (
                <tr key={vehicle._id}>
                  <td style={styles.td}>
                    {vehicle.vehicleNumber}
                  </td>

                  <td style={styles.td}>
                    {vehicle.vehicleType}
                  </td>

                  <td style={styles.td}>
                    {vehicle.ownerName || "Unknown"}
                  </td>

                  <td style={styles.td}>
                    {vehicle.rfidTagId || "Not Assigned"}
                  </td>

                  <td style={styles.td}>
                    <span
                      style={{
                        color: vehicle.rfidEnabled
                          ? "#16a34a"
                          : "#dc2626",
                        fontWeight: "bold"
                      }}
                    >
                      {vehicle.rfidEnabled
                        ? "Enabled"
                        : "Disabled"}
                    </span>
                  </td>
                  <td style={styles.td}>
  <button
    style={{
      ...styles.smallButton,
      background: "#fee2e2",
      color: "#b91c1c"
    }}
    onClick={() => handleDeleteVehicle(vehicle._id)}
  >
    <Trash2 size={14} /> Delete
  </button>
</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );


  // AI Detection page
  const renderDetection = () => (
    <div style={styles.panel}>
      <h3>AI Vehicle Number Plate Detection</h3>
      <p>Select an existing vehicle image from your computer.</p>

      <label
        style={{
          ...styles.button,
          display: "inline-flex",
          marginBottom: "18px"
        }}
      >
        <Upload size={17} /> Upload Vehicle Image

        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          style={{ display: "none" }}
        />
      </label>

      {imagePreview && (
        <div style={{ margin: "15px 0" }}>
          <h4>Image Preview</h4>

          <img
            src={imagePreview}
            alt="Vehicle preview"
            style={{
              width: "100%",
              maxWidth: "500px",
              maxHeight: "300px",
              objectFit: "contain",
              borderRadius: "10px",
              border: "1px solid #ddd"
            }}
          />
        </div>
      )}

      <button
        style={styles.button}
        onClick={handleAnalyzeVehicle}
        disabled={analyzing || !selectedImage}
      >
        <ScanLine size={17} />
        {analyzing ? "Analyzing..." : "Analyze Vehicle"}
      </button>

      {scannerResult && (
        <p style={{ marginTop: "18px", fontWeight: "600" }}>
          {scannerResult}
        </p>
      )}

      <p style={{ color: "#64748b", marginTop: "20px" }}>
        Detection uses uploaded images and OCR. Live camera detection
        is not enabled.
      </p>
    </div>
  );

  // Multiple toll plazas page
  const renderPlazas = () => (
    <div style={styles.panel}>
      <div style={styles.header}>
        <h3>Multiple Toll Plaza Management</h3>

        <button
          style={styles.button}
          onClick={() => setShowPlazaForm(!showPlazaForm)}
        >
          <Plus size={16} /> Add Toll Plaza
        </button>
      </div>

      {plazaMessage && <p>{plazaMessage}</p>}

      {showPlazaForm && (
        <form onSubmit={handleCreatePlaza}>
          <label>Toll Plaza Name</label>
          <input
            style={styles.input}
            value={plazaForm.plazaName}
            onChange={(e) =>
              setPlazaForm({
                ...plazaForm,
                plazaName: e.target.value
              })
            }
            placeholder="Enter toll plaza name"
            required
          />

          <label>Plaza Code</label>
          <input
            style={styles.input}
            value={plazaForm.plazaCode}
            onChange={(e) =>
              setPlazaForm({
                ...plazaForm,
                plazaCode: e.target.value
              })
            }
            placeholder="Example: TP003"
            required
          />

          <label>Location</label>
          <input
            style={styles.input}
            value={plazaForm.location}
            onChange={(e) =>
              setPlazaForm({
                ...plazaForm,
                location: e.target.value
              })
            }
            placeholder="Enter location"
            required
          />

          <label>Number of Lanes</label>
          <input
            style={styles.input}
            type="number"
            min="1"
            value={plazaForm.numberOfLanes}
            onChange={(e) =>
              setPlazaForm({
                ...plazaForm,
                numberOfLanes: e.target.value
              })
            }
            required
          />

          <button style={styles.button} type="submit">
            Register Toll Plaza
          </button>
        </form>
      )}

      <h3 style={{ marginTop: "25px" }}>
        Registered Toll Plazas
      </h3>

      {plazas.length === 0 ? (
        <p>No toll plazas found.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Plaza Name</th>
                <th style={styles.th}>Code</th>
                <th style={styles.th}>Location</th>
                <th style={styles.th}>Lanes</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {plazas.map((plaza) => (
                <tr key={plaza._id}>
                  <td style={styles.td}>{plaza.plazaName}</td>
                  <td style={styles.td}>{plaza.plazaCode}</td>
                  <td style={styles.td}>{plaza.location}</td>
                  <td style={styles.td}>{plaza.numberOfLanes}</td>
                  <td style={styles.td}>{plaza.status}</td>

                  <td style={styles.td}>
                    <button
                      style={{
                        ...styles.smallButton,
                        background:
                          plaza.status === "Active"
                            ? "#fee2e2"
                            : "#dcfce7",
                        color:
                          plaza.status === "Active"
                            ? "#b91c1c"
                            : "#166534"
                      }}
                      onClick={() => handlePlazaStatus(plaza)}
                    >
                      {plaza.status === "Active"
                        ? "Deactivate"
                        : "Activate"}
                    </button>

                    <button
                      style={{
                        ...styles.smallButton,
                        background: "#fee2e2",
                        color: "#b91c1c"
                      }}
                      onClick={() => handleDeletePlaza(plaza._id)}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  // Page selection
  const renderPage = () => {
    switch (activePage) {
      case "Vehicles":
        return renderVehicles();

      case "Transactions":
        return <Transactions />;
        case "RFID History":
  return <RfidHistory />;
case "AI Detection History":
  return <AiDetectionHistory />;

      case "AI Detection":
        return renderDetection();

      case "Analytics":
        return <Analytics />;

      case "Traffic Prediction":
        return <Traffic />;

      case "Multiple Toll Plazas":
        return renderPlazas();

      case "Settings":
        return (
          <div style={styles.panel}>
            <h3>Settings</h3>
            <p>AI Automated Toll Gate Management System</p>
            <p>Backend API: Connected through the configured API service.</p>
            <p>Vehicle detection: Image upload mode</p>
            <p>RFID: Software simulation</p>
            <p>Gate operation: Software simulation</p>
          </div>
        );

      default:
        return renderDashboard();
    }
  };

  return (
    <div style={styles.app}>
      <aside style={styles.sidebar}>
        <div style={styles.logo}>
          <Car
            size={25}
            style={{
              verticalAlign: "middle",
              marginRight: 8
            }}
          />
          AI TOLL GATE
        </div>

        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.name;

          return (
            <button
              key={item.name}
              onClick={() => setActivePage(item.name)}
              style={{
                ...styles.menuButton,
                ...(isActive ? styles.activeMenu : {})
              }}
            >
              <Icon size={18} />
              {item.name}
            </button>
          );
        })}

        <div style={{ marginTop: "35px" }}>
          <button
            style={styles.menuButton}
            onClick={() => {
              setActivePage("Dashboard");
              fetchData();
            }}
          >
            <LogOut size={18} />
            Back to Dashboard
          </button>
        </div>
      </aside>

      <main style={styles.main}>
        <div style={styles.header}>
          <div>
            <h2 style={styles.heading}>{activePage}</h2>

            <p style={{ color: "#64748b", margin: "7px 0 0" }}>
              AI Automated Toll Gate Management System
            </p>
          </div>

          <button
            style={styles.button}
            onClick={
              activePage === "Multiple Toll Plazas"
                ? fetchPlazas
                : fetchData
            }
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {errorMessage && (
          <div
            style={{
              ...styles.panel,
              color: "#b91c1c",
              background: "#fef2f2"
            }}
          >
            {errorMessage}
          </div>
        )}

        {loading && <p>Loading data...</p>}

        {renderPage()}
      </main>
    </div>
  );
}

export default Dashboard;
