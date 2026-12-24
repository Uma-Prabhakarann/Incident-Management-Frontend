
import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      login(response.data);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background: "#101426",
      color: "white",
      fontFamily: "Arial, sans-serif",
    }}>
      <form onSubmit={handleLogin} style={{
        width: "350px",
        padding: "35px",
        borderRadius: "16px",
        background: "#1b2140",
      }}>
        <h1 style={{ textAlign: "center" }}>NEXORA</h1>
        <p style={{ textAlign: "center", color: "#aab1ce" }}>
          INCIDENT INTELLIGENCE
        </p>

        <h2>Welcome Back</h2>
        <p>Sign in to your operations workspace.</p>

        <label>Email Address</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={inputStyle}
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={inputStyle}
        />

        {error && (
          <p style={{ color: "#ff7373" }}>{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={buttonStyle}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </div>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  padding: "12px",
  margin: "10px 0 20px",
  borderRadius: "7px",
  border: "1px solid #414969",
  background: "#101426",
  color: "white",
};

const buttonStyle = {
  width: "100%",
  padding: "13px",
  border: "none",
  borderRadius: "7px",
  background: "#7657f6",
  color: "white",
  fontWeight: "bold",
  cursor: "pointer",
};

export default Login;
