
import React, { useEffect, useRef, useState } from "react";
import "./CameraDetection.css";

const CameraDetection = () => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [cameraStatus, setCameraStatus] = useState("Not Connected");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [detectedPlate, setDetectedPlate] = useState("");

  const startCamera = async () => {
    try {
      setError("");
      setMessage("");

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera access requires localhost or HTTPS.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });

      streamRef.current = stream;
      videoRef.current.srcObject = stream;

      await videoRef.current.play();
      setCameraStatus("Connected");

    } catch (err) {
      setCameraStatus("Not Connected");
      setError(err.message || "Unable to access camera.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraStatus("Not Connected");
    setMessage("");
  };

  const captureImage = async () => {
    if (!videoRef.current || !videoRef.current.videoWidth) {
      setError("Start the camera before capturing.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;

    const context = canvas.getContext("2d");
    context.drawImage(videoRef.current, 0, 0);

    canvas.toBlob(async (blob) => {
      if (!blob) {
        setError("Image capture failed.");
        return;
      }

      const formData = new FormData();
      formData.append("image", blob, "vehicle.jpg");

      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/detection/frame`,
          {
            method: "POST",
            body: formData
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Upload failed.");
        }
setMessage("Vehicle image processed successfully!");
setDetectedPlate(
  result.detectedPlate ||
  result.candidatePlateText ||
  result.recognizedText ||
  "No number plate detected"
);
setError("");
        
        

      } catch (err) {
        setError(err.message || "Backend connection failed.");
      }
    }, "image/jpeg", 0.9);
  };

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach(track => track.stop());
    };
  }, []);

  return (
    <div className="camera-container">
      <h2>AI Vehicle Detection</h2>

      <div className="camera-status">
        Camera Status: <strong>{cameraStatus}</strong>
      </div>

      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className="camera-video"
      />

      <div className="camera-buttons">
        <button onClick={startCamera}>
          Start Camera
        </button>

        <button onClick={captureImage}>
          Capture Vehicle
        </button>

        <button onClick={stopCamera}>
          Stop Camera
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}
      {message && <p className="success-message">{message}</p>}
      {detectedPlate && (
  <p className="success-message">
    Detected Number Plate: <strong>{detectedPlate}</strong>
  </p>
)}
    </div>
  );
};

export default CameraDetection;
