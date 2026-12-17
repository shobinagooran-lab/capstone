import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api";

const emptyForm = { subject: "", topic: "", studyDate: "", duration: "30", reminderTime: "09:00" };

export default function SessionForm() {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    apiRequest("/sessions").then((sessions) => {
      const selected = sessions.find((item) => item._id === id);
      if (!selected) throw new Error("Session not found");
      setForm({
        subject: selected.subject,
        topic: selected.topic,
        studyDate: new Date(selected.studyDate).toISOString().slice(0, 10),
        duration: String(selected.duration),
        reminderTime: selected.reminderTime
      });
    }).catch((err) => setError(err.message));
  }, [id]);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (Number(form.duration) <= 0) return setError("Duration must be greater than zero");
    try {
      await apiRequest(id ? `/sessions/${id}` : "/sessions", {
        method: id ? "PUT" : "POST",
        body: JSON.stringify({ ...form, duration: Number(form.duration) })
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="form-page">
      <form className="session-form" onSubmit={submit}>
        <Link to="/dashboard" className="back-link">← Dashboard</Link>
        <h1>{id ? "Edit study session" : "Add study session"}</h1>
        {error && <p className="error">{error}</p>}
        <label>Subject<input name="subject" value={form.subject} onChange={update} placeholder="Example: Computer Networks" required /></label>
        <label>Topic<input name="topic" value={form.topic} onChange={update} placeholder="Example: OSI Model" required /></label>
        <label>Study date<input name="studyDate" type="date" value={form.studyDate} onChange={update} required /></label>
        <label>Duration (minutes)<input name="duration" type="number" min="1" value={form.duration} onChange={update} required /></label>
        <label>Reminder time<input name="reminderTime" type="time" value={form.reminderTime} onChange={update} required /></label>
        <button className="primary-btn">{id ? "Save changes" : "Add session"}</button>
      </form>
    </main>
  );
}
