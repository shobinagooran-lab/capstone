import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      await apiRequest("/auth/register", { method: "POST", body: JSON.stringify(form) });
      alert("Registration successful. Please log in.");
      navigate("/login");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">SMART STUDY PLANNER</p>
        <h1>Create account</h1>
        <p className="muted">Plan your study time and track your progress.</p>
        {error && <p className="error">{error}</p>}
        <label>Full name<input name="name" value={form.name} onChange={update} required /></label>
        <label>Email<input name="email" type="email" value={form.email} onChange={update} required /></label>
        <label>Password<input name="password" type="password" minLength="6" value={form.password} onChange={update} required /></label>
        <button className="primary-btn">Register</button>
        <p className="muted center">Already registered? <Link to="/login">Login</Link></p>
      </form>
    </main>
  );
}
