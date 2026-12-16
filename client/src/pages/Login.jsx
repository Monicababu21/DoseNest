import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";
import { Eye, EyeOff, HeartPulse, ArrowRight, ShieldCheck } from "lucide-react";
import "./Login.css";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
        const data = await loginUser(formData);

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        alert(data.message);
        navigate("/dashboard");

    } catch (error) {
        alert(error.message);
    }
  };

  return (
    <div className="login-container">

      <div className="login-left">

        <div className="brand">
          <div className="brand-icon">
            <HeartPulse size={25} />
          </div>
          <span>DoseNest</span>
        </div>

        <div className="login-illustration">
          <div className="illustration-circle">
            <HeartPulse size={65} strokeWidth={1.3} />
          </div>

          <div className="floating-card card-one">
            <span>✦</span>
            Your health, organised.
          </div>

          <div className="floating-card card-two">
            <ShieldCheck size={18} />
            Your schedule, your space.
          </div>
        </div>

        <div className="left-content">
          <h1>A little reminder.<br />A healthier routine.</h1>
          <p>
            Keep your daily medicine schedule organised
            and stay on track, one dose at a time.
          </p>
        </div>

        <div className="left-footer">
          YOUR DAILY MEDICATION COMPANION
        </div>

      </div>

      <div className="login-right">

        <div className="login-form-wrapper">

          <div className="mobile-brand">
            <HeartPulse size={25} />
            <span>DoseNest</span>
          </div>

          <div className="welcome-text">
            <span className="welcome-label">WELCOME BACK</span>
            <h2>Good to see you!</h2>
            <p>Sign in to continue managing your daily routine.</p>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="input-group">
              <label>Email address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="input-group">
              <label>Password</label>

              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <button type="submit" className="login-button">
              Sign In
              <ArrowRight size={18} />
            </button>

          </form>

          <div className="login-divider">
            <span>YOUR WELLNESS SPACE</span>
          </div>

          <div className="login-note">
            <ShieldCheck size={19} />
            <p>Your account and medicine schedules are private.</p>
          </div>

          <p className="register-text">
            New to DoseNest? <Link to="/register">Create an account</Link>
          </p>

        </div>

        <div className="right-footer">
          Made for simpler, more organised days.
        </div>

      </div>

    </div>
  );
}

export default Login;