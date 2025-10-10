import React, { useState } from "react";
import axios from "axios";
import { useStore } from "../store";
import "../loginn.css"; // 👈 make sure this path is correct

export default function Login() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(0);
  const setEmailStore = useStore((s) => s.setEmail);

  const requestOtp = async () => {
    if (!email) return alert("Please enter your email");
    const r = await axios.post("https://ticket-dashboard-demo.onrender.com/auth/request-otp", { email });
    alert("Demo OTP: " + r.data.otp + "\n(Also printed in backend logs)");
    setStep(1);
  };

  const verify = async () => {
    if (!otp) return alert("Please enter the OTP");
    const r = await axios.post("https://ticket-dashboard-demo.onrender.com/auth/verify", { email, otp });
    setEmailStore(email);
    setStep(2);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {step === 0 && (
          <>
            <h2>Login with Email (OTP)</h2>
            <p>Enter your email to receive an OTP.</p>
            <input
              type="email"
              placeholder="you@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button onClick={requestOtp}>Request OTP</button>
          </>
        )}

        {step === 1 && (
          <>
            <h2>Verify OTP</h2>
            <p>Enter the OTP sent to your email.</p>
            <input
              type="text"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            <button onClick={verify}>Verify & Continue</button>
          </>
        )}

        {step === 2 && (
          <div className="success-box">
            <h2>✅ Logged in successfully</h2>
            <p>You can now access your dashboard.</p>
          </div>
        )}

        <small className="demo-note">Demo login — OTP printed in backend console</small>
      </div>
    </div>
  );
}
