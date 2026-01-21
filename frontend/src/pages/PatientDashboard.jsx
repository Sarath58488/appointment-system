import React, { useEffect, useState } from "react";
import { api } from "../api";

export default function PatientDashboard() {
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [appointments, setAppointments] = useState([]);
  const [msg, setMsg] = useState("");

  const fetchMine = async () => {
    try {
      const res = await api.get("/api/appointments/mine");
      setAppointments(res.data);
    } catch (err) {
      setMsg(err?.response?.data?.message || "Error fetching appointments");
    }
  };

  useEffect(() => {
    fetchMine();
  }, []);

  const book = async () => {
    setMsg("");
    try {
      await api.post("/api/appointments/book", { doctorId, date, timeSlot });
      setMsg("Appointment booked ✅");
      setDoctorId("");
      setDate("");
      setTimeSlot("");
      fetchMine();
    } catch (err) {
      setMsg(err?.response?.data?.message || "Booking failed ❌");
    }
  };

  const cancelAppt = async (id) => {
    setMsg("");
    try {
      await api.patch(`/api/appointments/${id}/cancel`);
      setMsg("Cancelled ✅");
      fetchMine();
    } catch (err) {
      setMsg(err?.response?.data?.message || "Cancel failed ❌");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Patient Dashboard</h2>

      <h3>Book Appointment</h3>

      <input
        placeholder="Doctor ID (copy from doctor login response)"
        value={doctorId}
        onChange={(e) => setDoctorId(e.target.value)}
        style={{ width: 400 }}
      />
      <br /><br />

      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />
      <br /><br />

      <input
        placeholder="Time Slot (ex: 10:00 AM)"
        value={timeSlot}
        onChange={(e) => setTimeSlot(e.target.value)}
      />
      <br /><br />

      <button onClick={book}>Book</button>

      {msg && <p style={{ color: "green" }}>{msg}</p>}

      <hr />

      <h3>My Appointments</h3>
      {appointments.map((a) => (
        <div key={a._id} style={{ marginBottom: 10 }}>
          <p>
            <b>Date:</b> {a.date} | <b>Slot:</b> {a.timeSlot} |{" "}
            <b>Status:</b> {a.status}
          </p>

          <button
            disabled={a.status !== "PENDING"}
            onClick={() => cancelAppt(a._id)}
          >
            Cancel
          </button>
        </div>
      ))}
    </div>
  );
}
