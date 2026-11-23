import Webcam from "react-webcam";
import Analytics from "./Analytics";
import API from "../services/api";
import Transactions from "./Transactions";
import React, { useState, useEffect } from "react";

import {
  LayoutDashboard,
  Car,
  IndianRupee,
  Activity,
  Users,
  History,
  ScanLine,
  BarChart3,
  Settings,
  LogOut,
  Bell,
  RefreshCw
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

const API_URL = "https://ai-automation-toll-gate-1.onrender.com";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Vehicles", icon: Car },
  { name: "Transactions", icon: History },
  { name: "AI Detection", icon: ScanLine },
  { name: "Analytics", icon: BarChart3 },
  { name: "Settings", icon: Settings }
];

function Dashboard({ onLogout }) {
  const [activePage, setActivePage] = useState("Dashboard");

  const [vehicles, setVehicles] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [showVehicleForm, setShowVehicleForm] = useState(false);

  const [vehicleForm, setVehicleForm] = useState({
    vehicleNumber: "",
    vehicleType: "Car",
    ownerName: ""
  });

  const [registerMessage, setRegisterMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedImage, setSelectedImage] = useState(null);
  const [cameraEnabled, setCameraEnabled] = useState(false);
const webcamRef = React.useRef(null);
  const [imagePreview, setImagePreview] = useState("");

  const handleImageChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }


    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };


  // Fetch data from MongoDB
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const vehicleResponse = await fetch(
        `${API_URL}/api/vehicles`
      );

      const vehicleData = await vehicleResponse.json();

      if (!vehicleResponse.ok || vehicleData.success === false) {
        throw new Error(
          vehicleData.message || "Unable to fetch vehicles"
        );
      }

      setVehicles(vehicleData.vehicles || []);

      try {
        const transactionResponse = await fetch(
          `${API_URL}/api/transactions`
        );

        const transactionData = await transactionResponse.json();

        if (transactionResponse.ok) {
          setTransactions(transactionData.transactions || []);
        } else {
          setTransactions([]);
          console.error("Transaction loading failed");
        }
      } catch (transactionError) {
        console.error("Transaction error:", transactionError);
        setTransactions([]);
      }

    } catch (err) {
      console.error("Dashboard Error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Register vehicle
  const handleRegisterVehicle = async (e) => {
    e.preventDefault();

    try {
      setRegisterMessage("");

      const response = await fetch(
        `${API_URL}/api/vehicles/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(vehicleForm)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setRegisterMessage("Vehicle registered successfully!");

      setVehicleForm({
        vehicleNumber: "",
        vehicleType: "Car",
        ownerName: ""
      });

      setShowVehicleForm(false);

      await fetchData();

    } catch (error) {
      setRegisterMessage(error.message);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Dashboard statistics
  const totalVehicles = vehicles.length;
  const totalTransactions = transactions.length;

  const successfulTransactions = transactions.filter(
    (transaction) => transaction.paymentStatus === "Success"
  );

  const totalRevenue = successfulTransactions.reduce(
    (total, transaction) =>
      total + Number(transaction.tollAmount || 0),
    0
  );

  const chartData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));

    const dayTransactions = transactions.filter((transaction) => {
      if (!transaction.createdAt) return false;

      const transactionDate = new Date(transaction.createdAt);

      return (
        transactionDate.getDate() === date.getDate() &&
        transactionDate.getMonth() === date.getMonth() &&
        transactionDate.getFullYear() === date.getFullYear()
      );
    });

    return {
      day: date.toLocaleDateString("en-IN", {
        weekday: "short"
      }),
      vehicles: dayTransactions.length
    };
  });

  const cards = [
    {
      title: "Total Vehicles",
      value: totalVehicles,
      icon: Car
    },
    {
      title: "Total Revenue",
      value: `₹${totalRevenue}`,
      icon: IndianRupee
    },
    {
      title: "Total Transactions",
      value: totalTransactions,
      icon: Activity
    },
    {
      title: "Successful Payments",
      value: successfulTransactions.length,
      icon: Users
    }
  ];
// Capture image from webcam
const captureImage = async () => {
  try {
    const imageSrc = webcamRef.current?.getScreenshot();

    if (!imageSrc) {
      alert("Unable to capture image. Please check your camera.");
      return;
    }

    const response = await fetch(imageSrc);
    const blob = await response.blob();

    const imageFile = new File(
      [blob],
      "vehicle-capture.jpg",
      { type: "image/jpeg" }
    );

    setSelectedImage(imageFile);
    setImagePreview(imageSrc);
    setCameraEnabled(false);

    alert("Vehicle image captured successfully!");
  } catch (error) {
    console.error("Camera capture error:", error);
    alert("Unable to capture vehicle image.");
  }
};
  // AI vehicle detection
  const handleAnalyzeVehicle = async () => {
    if (!selectedImage) {
      alert("Please select a vehicle image first.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("image", selectedImage);

      const response = await API.post(
        "/detection/frame",
        formData
      );

      const result = response.data;

      const ocrText = (
        result.candidatePlateText || ""
      ).toUpperCase();

      console.log("FULL OCR RESULT:", result);
      console.log("OCR TEXT:", ocrText);

      const matches = ocrText.match(
        /[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{4}/g
      );

      const plateNumber = matches ? matches[0] : "";

      alert("OCR detected: " + plateNumber);

      if (!plateNumber) {
        alert(
          "Image analyzed, but no vehicle number plate was recognized."
        );
        return;
      }

      const vehicleResponse = await API.post(
        "/vehicles/find-or-register",
        {
          vehicleNumber: plateNumber,
          vehicleType: "Car"
        }
      );

      const transactionResponse = await API.post(
        "/transactions",
        {
          vehicleNumber: plateNumber,
          paymentStatus: "Pending"
        }
      );

      await fetchData();

      alert(
        "Recognized Plate: " + plateNumber +
        "\n" +
        vehicleResponse.data.message +
        "\n" +
        transactionResponse.data.message +
        "\nToll Amount: ₹" +
        transactionResponse.data.transaction.tollAmount
      );

    } catch (error) {
      console.error("Vehicle analysis failed:", error);

      alert(
        error.response?.data?.message ||
        "Vehicle analysis failed. Check your backend."
      );
    }
  };

  // Page navigation
  const renderPage = () => {
    switch (activePage) {

      case "Vehicles":
        return (
          <section className="page-section">
            <h2>Vehicle Management</h2>
            <p>Registered vehicles from MongoDB</p>

            <button
              onClick={() => {
                setRegisterMessage("");
                setShowVehicleForm(!showVehicleForm);
              }}
            >
              + Add New Vehicle
            </button>

            {registerMessage && (
              <p>{registerMessage}</p>
            )}

            {showVehicleForm && (
              <form onSubmit={handleRegisterVehicle}>
                <h3>Register New Vehicle</h3>

                <input
                  type="text"
                  placeholder="Vehicle Number"
                  value={vehicleForm.vehicleNumber}
                  onChange={(e) =>
                    setVehicleForm({
                      ...vehicleForm,
                      vehicleNumber: e.target.value
                    })
                  }
                  required
                />

                <input
                  type="text"
                  placeholder="Vehicle Type"
                  value={vehicleForm.vehicleType}
                  onChange={(e) =>
                    setVehicleForm({
                      ...vehicleForm,
                      vehicleType: e.target.value
                    })
                  }
                  required
                />

                <input
                  type="text"
                  placeholder="Owner Name"
                  value={vehicleForm.ownerName}
                  onChange={(e) =>
                    setVehicleForm({
                      ...vehicleForm,
                      ownerName: e.target.value
                    })
                  }
                />

                <button type="submit">
                  Register Vehicle
                </button>

                <button
                  type="button"
                  onClick={() => setShowVehicleForm(false)}
                >
                  Cancel
                </button>
              </form>
            )}

            {loading ? (
              <p>Loading vehicles...</p>
            ) : (
              <div className="stat-card">
                <h3>Registered Vehicles: {totalVehicles}</h3>

                {vehicles.length === 0 ? (
                  <p>No vehicles registered yet.</p>
                ) : (
                  <div style={{ overflowX: "auto" }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr>
                          <th style={cellStyle}>Vehicle Number</th>
                          <th style={cellStyle}>Vehicle Type</th>
                          <th style={cellStyle}>Owner Name</th>
                        </tr>
                      </thead>

                      <tbody>
                        {vehicles.map((vehicle) => (
                          <tr key={vehicle._id}>
                            <td style={cellStyle}>
                              {vehicle.vehicleNumber}
                            </td>
                            <td style={cellStyle}>
                              {vehicle.vehicleType}
                            </td>
                            <td style={cellStyle}>
                              {vehicle.ownerName || "Unknown"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>
        );

      case "Transactions":
        return <Transactions />;

      case "AI Detection":
        return (
          <section className="page-section">
            <h2>AI Vehicle Detection</h2>
            <p>Monitor vehicle detection information.</p>

            <div className="stats-grid">
              <div className="stat-card">
                <ScanLine size={30} />
                <h3>Vehicle Detection</h3>
                <h2>Active</h2>
                <p>Vehicle image upload is working</p>
              </div>

              <div className="stat-card">
                <Car size={30} />
                <h3>Number Plate Recognition</h3>
                <h2>Active</h2>
                <p>OCR number plate recognition connected</p>
              </div>

              <div className="stat-card">
                <Activity size={30} />
                <h3>Camera Status</h3>
                <h2>Upload Mode</h2>
                <p>
                  Vehicle image upload is available; live camera is pending
                </p>
              </div>

              <div className="stat-card">
                <History size={30} />
                <h3>Last Detection</h3>
                <h2>Detection Available</h2>
                <p>Recognized vehicles are saved in MongoDB</p>
              </div>
            </div>

            <div className="stat-card">
              <h3>Upload Vehicle Image</h3>
              <p>Select a vehicle image from your computer.</p>
            <div style={{ marginBottom: "15px" }}>
  <button
    type="button"
    onClick={() => setCameraEnabled(true)}
  >
    Start Camera
  </button>

  {cameraEnabled && (
    <div style={{ marginTop: "15px" }}>
      <Webcam
        ref={webcamRef}
        audio={false}
        screenshotFormat="image/jpeg"
        videoConstraints={{ facingMode: "user" }}
        style={{
          width: "100%",
          maxWidth: "400px",
          borderRadius: "10px"
        }}
      />

      <div>
        <button
          type="button"
          onClick={captureImage}
        >
          Capture Image
        </button>

        <button
          type="button"
          onClick={() => setCameraEnabled(false)}
        >
          Stop Camera
        </button>
      </div>
    </div>
  )}
</div>

              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />

              {imagePreview && (
                <div>
                  <h3>Image Preview</h3>
                  <img
                    src={imagePreview}
                    alt="Vehicle Preview"
                    style={{
                      width: "300px",
                      maxWidth: "100%",
                      borderRadius: "10px",
                      marginTop: "15px"
                    }}
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  
                  handleAnalyzeVehicle();
                }}
                disabled={!selectedImage}
              >
                Analyze Vehicle
              </button>
            </div>

            <div className="stat-card">
              <h3>AI Detection Information</h3>
              <p>
                The system uses Tesseract.js OCR to extract
                vehicle registration numbers from uploaded images.
                Recognized vehicle details are validated and
                automatically stored in MongoDB.
              </p>
            </div>
          </section>
        );

      case "Analytics":
        return <Analytics />;

      case "Settings":
        return (
          <section className="page-section">
            <h2>System Settings</h2>
            <p>Manage your AI Toll Gate system information.</p>

            <div className="stats-grid">
              <div className="stat-card">
                <Settings size={30} />
                <h3>Admin Profile</h3>
                <p>Administrator</p>
                <p>Role: System Admin</p>
              </div>

              <div className="stat-card">
                <Activity size={30} />
                <h3>System Information</h3>
                <p>Project: AI Automation Toll Gate</p>
                <p>Technology: MERN Stack</p>
                <p>Database: MongoDB Atlas</p>
              </div>

              <div className="stat-card">
                <Car size={30} />
                <h3>Toll Charges</h3>
                <p>Bike: ₹30</p>
                <p>Car: ₹100</p>
                <p>Bus: ₹150</p>
                <p>Truck: ₹200</p>
              </div>

              <div className="stat-card">
                <Users size={30} />
                <h3>System Features</h3>
                <p>Vehicle Registration</p>
                <p>AI Number Plate Recognition</p>
                <p>Digital Toll Transactions</p>
                <p>Payment Management</p>
              </div>
            </div>

            <div className="stat-card">
              <h3>Admin Account</h3>
              <p>Click below to safely exit the admin dashboard.</p>

              <button
                className="logout-button"
                onClick={onLogout}
              >
                <LogOut size={18} /> Logout
              </button>
            </div>
          </section>
        );

      default:
        return (
          <>
            <section className="welcome-banner">
              <div>
                <p>INTELLIGENT TOLL MANAGEMENT</p>
                <h1>Welcome to AI Toll Gate</h1>
                <span>
                  Smart technology for smarter transportation.
                </span>
              </div>
              <ScanLine size={65} />
            </section>

            {error && (
              <div className="stat-card">
                <p style={{ color: "#ff7777" }}>
                  Backend Error: {error}
                </p>
                <p>
                  Check that your backend and MongoDB are running.
                </p>
                <button onClick={fetchData}>
                  <RefreshCw size={16} /> Retry
                </button>
              </div>
            )}

            {loading ? (
              <p>Loading real project data...</p>
            ) : (
              <section className="stats-grid">
                {cards.map((card) => {
                  const Icon = card.icon;

                  return (
                    <div className="stat-card" key={card.title}>
                      <div className="stat-icon">
                        <Icon size={25} />
                      </div>
                      <p>{card.title}</p>
                      <h2>{card.value}</h2>
                      <span>Live database data</span>
                    </div>
                  );
                })}
              </section>
            )}

            <section className="chart-section">
              <h2>Weekly Transaction Analytics</h2>
              <p>Actual transaction activity</p>

              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#263653"
                    />
                    <XAxis dataKey="day" stroke="#9aacc9" />
                    <YAxis stroke="#9aacc9" allowDecimals={false} />
                    <Tooltip />
                    <Bar
                      dataKey="vehicles"
                      fill="#00bfff"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </>
        );
    }
  };

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <h2 className="brand">⚡ AI TOLL GATE</h2>

        <p className="menu-heading">MAIN MENU</p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`menu-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <Icon size={20} />
              {item.name}
            </button>
          );
        })}

        <button className="logout-button" onClick={onLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>{activePage}</h1>
            <p>AI Toll Management System</p>
          </div>

          <div className="admin-profile">
            <button
              onClick={fetchData}
              title="Refresh dashboard data"
              style={{
                background: "transparent",
                border: "none",
                color: "inherit",
                cursor: "pointer"
              }}
            >
              <RefreshCw size={19} />
            </button>

            <Bell size={19} />
            <span>●</span> Admin
          </div>
        </header>

        {renderPage()}
      </main>
    </div>
  );
}

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  textAlign: "left",
  color: "inherit"
};

const cellStyle = {
  padding: "12px",
  borderBottom: "1px solid #263653"
};

export default Dashboard;
