import { useState } from "react";
import "./Login.css";

function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("applicant"); // default role
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    const url = isRegister ? "/register" : "/login";
    const body = isRegister 
      ? { name, email, password, role }
      : { email, password };

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      let data;
      try {
        data = await response.json();
      } catch (parseErr) {
        throw new Error("Invalid response from server");
      }

      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setMessage(`${isRegister ? "Registration" : "Login"} successful!`);
      } else if (data.error) {
        throw new Error(data.error);
      }
    } catch (err) {
      setError(err.message || "Connection error. Please check if backend is running.");
    }
  };

  return (
    <div className="login-container">
      <form onSubmit={handleSubmit} className="login-card">
        <h1>{isRegister ? "Register" : "Recruiter Login"}</h1>

        {error && <div style={{ color: "red", marginTop: "10px" }}>{error}</div>}
        {message && <div style={{ color: "green", marginTop: "10px" }}>{message}</div>}

        {isRegister && (
          <input
            type="text"
            placeholder="Enter Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}

        <input
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Enter Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {isRegister && (
          <div style={{ marginTop: "10px" }}>
            <label style={{ marginRight: "10px", color: "black" }}>Role:</label>
            <select 
              value={role} 
              onChange={(e) => setRole(e.target.value)}
              style={{ padding: "5px" }}
            >
              <option value="applicant">Applicant</option>
              <option value="recruiter">Recruiter</option>
            </select>
          </div>
        )}

        <button type="submit">{isRegister ? "Register" : "Login"}</button>

        {!isRegister && <p style={{ cursor: "pointer" }}>Forgot Password?</p>}

        <p>
          {isRegister ? "Already have an account? " : "Don't have an account? "}
          <a 
            href="#" 
            onClick={(e) => {
              e.preventDefault();
              setIsRegister(!isRegister);
              setMessage("");
              setError("");
            }}
          >
            {isRegister ? "Login" : "Register"}
          </a>
        </p>
      </form>
    </div>
  );
}

export default Login;
