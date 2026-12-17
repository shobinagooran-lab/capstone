import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import SessionForm from "./pages/SessionForm";
import "./App.css";

function ProtectedRoute({ children }) {
  return localStorage.getItem("token") ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const [loggedIn, setLoggedIn] = useState(Boolean(localStorage.getItem("token")));
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setLoggedIn(false);
    navigate("/login");
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to={loggedIn ? "/dashboard" : "/login"} replace />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login onLogin={() => setLoggedIn(true)} />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard onLogout={handleLogout} /></ProtectedRoute>} />
      <Route path="/session/new" element={<ProtectedRoute><SessionForm /></ProtectedRoute>} />
      <Route path="/session/:id" element={<ProtectedRoute><SessionForm /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return <BrowserRouter><AppRoutes /></BrowserRouter>;
}
