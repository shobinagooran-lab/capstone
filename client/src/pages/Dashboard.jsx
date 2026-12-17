import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api";

function localDateKey(value) {
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function sessionDateTime(session) {
  return new Date(`${localDateKey(session.studyDate)}T${session.reminderTime}:00`);
}

export default function Dashboard({ onLogout }) {
  const [sessions, setSessions] = useState([]);
  const [error, setError] = useState("");
  const [now, setNow] = useState(new Date());
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const loadSessions = useCallback(async () => {
    try {
      setSessions(await apiRequest("/sessions"));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => { loadSessions(); }, [loadSessions]);
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const todayKey = localDateKey(now);
  const todaysSessions = useMemo(
    () => sessions.filter((item) => localDateKey(item.studyDate) === todayKey),
    [sessions, todayKey]
  );
  const completed = todaysSessions.filter((item) => item.status === "Completed").length;
  const minutes = todaysSessions.filter((item) => item.status === "Completed")
    .reduce((sum, item) => sum + Number(item.duration), 0);

  function reminderLabel(session) {
    if (session.status === "Completed") return "Completed";
    const scheduled = sessionDateTime(session);
    if (localDateKey(session.studyDate) < todayKey) return "Overdue";
    if (localDateKey(session.studyDate) === todayKey && now >= scheduled) return "Due Now";
    return "Upcoming";
  }

  async function toggleStatus(session) {
    const status = session.status === "Completed" ? "Pending" : "Completed";
    try {
      await apiRequest(`/sessions/${session._id}`, { method: "PUT", body: JSON.stringify({ status }) });
      loadSessions();
    } catch (err) { setError(err.message); }
  }

  async function deleteSession(id) {
    if (!window.confirm("Delete this study session?")) return;
    try {
      await apiRequest(`/sessions/${id}`, { method: "DELETE" });
      loadSessions();
    } catch (err) { setError(err.message); }
  }

  return (
    <main className="dashboard">
      <header className="topbar">
        <div><p className="eyebrow">SMART STUDY PLANNER</p><h1>My Dashboard</h1></div>
        <div className="top-actions"><span className="welcome">Hi, {user.name || "Student"}</span><button className="outline-btn" onClick={onLogout}>Logout</button></div>
      </header>

      <section className="intro-row">
        <div><h2>Today's study plan</h2><p className="muted">Stay consistent. One session at a time.</p></div>
        <Link className="primary-link" to="/session/new">+ Add session</Link>
      </section>

      {error && <p className="error">{error}</p>}

      <section className="stats-grid">
        <article className="stat-card"><span>Total sessions today</span><strong>{todaysSessions.length}</strong></article>
        <article className="stat-card"><span>Completed sessions</span><strong>{completed}</strong></article>
        <article className="stat-card"><span>Study minutes completed</span><strong>{minutes}</strong></article>
        <article className="stat-card"><span>Daily progress</span><strong>{todaysSessions.length ? Math.round(completed / todaysSessions.length * 100) : 0}%</strong></article>
      </section>

      <section className="list-section">
        <div className="section-heading"><div><h2>Study sessions</h2><p className="muted">Your personal schedule</p></div><button className="outline-btn" onClick={loadSessions}>Refresh</button></div>
        {sessions.length === 0 ? <div className="empty-state"><h3>No sessions yet</h3><p className="muted">Add your first study session to get started.</p><Link to="/session/new" className="primary-link">Create session</Link></div> :
          <div className="session-list">
            {sessions.map((session) => {
              const label = reminderLabel(session);
              return <article className="session-card" key={session._id}>
                <div className="session-main">
                  <div className="session-title-row"><h3>{session.subject}</h3><span className={`status ${label.toLowerCase().replace(" ", "-")}`}>{label}</span></div>
                  <p>{session.topic}</p>
                  <div className="session-meta"><span>{localDateKey(session.studyDate)}</span><span>{session.reminderTime}</span><span>{session.duration} min</span></div>
                </div>
                <div className="session-actions">
                  <button className="small-btn" onClick={() => toggleStatus(session)}>{session.status === "Completed" ? "Mark pending" : "Complete"}</button>
                  <Link className="small-link" to={`/session/${session._id}`}>Edit</Link>
                  <button className="delete-btn" onClick={() => deleteSession(session._id)}>Delete</button>
                </div>
              </article>;
            })}
          </div>}
      </section>
    </main>
  );
}
