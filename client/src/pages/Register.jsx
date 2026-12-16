import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HeartPulse, Eye, EyeOff, ArrowRight, ShieldCheck } from "lucide-react";
import "./Register.css";
import { registerUser } from "../services/authService";

function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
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
        const data = await registerUser(formData);

        alert(data.message);
        navigate("/login");

    } catch (error) {
        alert(error.message);
    }
  };
  return (
    <div className="register-container">

      <div className="register-left">

        <div className="register-brand">
          <div className="register-brand-icon">
            <HeartPulse size={25} />
          </div>
          <span>DoseNest</span>
        </div>

        <div className="register-art">
          <div className="register-art-circle">
            <HeartPulse size={65} strokeWidth={1.3} />
          </div>

          <div className="register-floating-card">
            <span>✦</span>
            Small steps, healthier days.
          </div>
        </div>

        <div className="register-left-content">
          <h1>Make room for<br />better routines.</h1>
          <p>
            Create your personal space to organise
            your daily medicine schedules and track
            your progress.
          </p>
        </div>

        <div className="register-left-footer">
          A SIMPLE WAY TO STAY ORGANISED
        </div>

      </div>

      <div className="register-right">

        <div className="register-form-wrapper">

          <div className="register-mobile-brand">
            <HeartPulse size={25} />
            <span>DoseNest</span>
          </div>

          <div className="register-heading">
            <span className="register-label">GET STARTED</span>
            <h2>Create your account</h2>
            <p>Let's make your daily routine easier.</p>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="register-input-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="register-input-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="register-input-group">
              <label>Password</label>

              <div className="register-password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  minLength="6"
                  required
                />

                <button
                  type="button"
                  className="register-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              <small>Use at least 6 characters.</small>
            </div>

            <button type="submit" className="register-button">
              Create Account
              <ArrowRight size={18} />
            </button>

          </form>

          <div className="register-security">
            <ShieldCheck size={19} />
            <p>Your account information stays private.</p>
          </div>

          <p className="register-login-text">
            Already have an account?
            <Link to="/login"> Sign in</Link>
          </p>

        </div>

        <div className="register-right-footer">
          Made for simpler, more organised days.
        </div>

      </div>

    </div>
  );
}

export default Register;