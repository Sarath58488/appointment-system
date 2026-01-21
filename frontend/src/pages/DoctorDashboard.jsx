import React, { useEffect, useState } from "react";
import { api } from "../api";

export default function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [msg, setMsg] = useState("");

  const fetchDoctor = async () => {
    try {
      const res = await api.get("/api/appointments/doctor");
      setAppointments(res.data);
    } catch (err) {
      setMsg(err?.response?.data?.message || "Error fetching appointments");
    }
  };

  useEffect(() => {
    fetchDoctor();
  }, []);

  const updateStatus = async (id, status) => {
    setMsg("");
    try {
      await api.patch(`/api/appointments/${id}/status`, { status });
      setMsg("Status updated ✅");
      fetchDoctor();
    } catch (err) {
      setMsg(err?.response?.data?.message || "Update failed ❌");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Doctor Dashboard</h2>

      {msg && <p style={{ color: "green" }}>{msg}</p>}

      <h3>My Appointments</h3>

      {appointments.map((a) => (
        <div key={a._id} style={{ marginBottom: 15 }}>
          <p>
            <b>Patient:</b> {a.patientId?.name || "N/A"} |{" "}
            <b>Date:</b> {a.date} | <b>Slot:</b> {a.timeSlot} |{" "}
            <b>Status:</b> {a.status}
          </p>

          <button onClick={() => updateStatus(a._id, "APPROVED")}>Approve</button>{" "}
          <button onClick={() => updateStatus(a._id, "COMPLETED")}>Complete</button>{" "}
          <button onClick={() => updateStatus(a._id, "CANCELLED")}>Cancel</button>
        </div>
      ))}
    </div>
  );
}
