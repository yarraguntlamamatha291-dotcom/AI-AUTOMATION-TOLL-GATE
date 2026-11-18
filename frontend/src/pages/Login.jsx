
import React, { useState } from "react";
import { ShieldCheck, Lock, Mail, Eye, EyeOff } from "lucide-react";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email.trim() && password.trim()) {
      onLogin();
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <ShieldCheck size={42} />
        </div>

        <h1>AI TOLL GATE</h1>
        <p className="login-subtitle">
          Intelligent Toll Management System
        </p>

        <h2>Welcome Back!</h2>
        <p className="login-description">
          Login to access your admin dashboard.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>
          <div className="input-box">
            <Mail size={19} />
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label>Password</label>
          <div className="input-box">
            <Lock size={19} />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="eye-button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          <button type="submit" className="login-button">
            Login to Dashboard
          </button>
        </form>

        <p className="login-footer">
          Secure Admin Access | AI Automation Toll Gate
        </p>
      </div>
    </div>
  );
}

export default Login;
