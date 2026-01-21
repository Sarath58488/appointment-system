const express = require("express");
const Appointment = require("../models/Appointment");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// ✅ Patient books appointment
router.post("/book", protect, async (req, res) => {
  try {
    if (req.user.role !== "PATIENT") {
      return res.status(403).json({ message: "Only patients can book appointments" });
    }

    const { doctorId, date, timeSlot } = req.body;

    if (!doctorId || !date || !timeSlot) {
      return res.status(400).json({ message: "doctorId, date, timeSlot required" });
    }

    // ✅ Prevent slot overlap (same doctor same date same timeSlot)
    const alreadyBooked = await Appointment.findOne({ doctorId, date, timeSlot });

    if (alreadyBooked) {
      return res.status(400).json({ message: "Slot already booked ❌" });
    }

    const appt = await Appointment.create({
      patientId: req.user.userId,
      doctorId,
      date,
      timeSlot,
      status: "PENDING",
    });

    res.status(201).json({ message: "Appointment booked ✅", appointment: appt });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ✅ Patient view their appointments
router.get("/mine", protect, async (req, res) => {
  try {
    if (req.user.role !== "PATIENT") {
      return res.status(403).json({ message: "Only patients can view this" });
    }

    const appointments = await Appointment.find({ patientId: req.user.userId })
      .populate("doctorId", "name email role")
      .sort({ createdAt: -1 });

    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ✅ Doctor view their appointments
router.get("/doctor", protect, async (req, res) => {
  try {
    if (req.user.role !== "DOCTOR") {
      return res.status(403).json({ message: "Only doctors can view this" });
    }

    const appointments = await Appointment.find({ doctorId: req.user.userId })
      .populate("patientId", "name email role")
      .sort({ createdAt: -1 });

    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ✅ Doctor update appointment status (Approve/Complete/Cancel)
router.patch("/:id/status", protect, async (req, res) => {
  try {
    if (req.user.role !== "DOCTOR") {
      return res.status(403).json({ message: "Only doctors can update status" });
    }

    const { status } = req.body;
    const { id } = req.params;

    const appointment = await Appointment.findById(id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // ✅ Ensure doctor updates only his appointments
    if (appointment.doctorId.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Not allowed" });
    }

    // ✅ Prevent approving overlapping appointments
    if (status === "APPROVED") {
      const overlap = await Appointment.findOne({
        _id: { $ne: appointment._id },
        doctorId: appointment.doctorId,
        date: appointment.date,
        timeSlot: appointment.timeSlot,
        status: "APPROVED",
      });

      if (overlap) {
        return res.status(400).json({ message: "Overlapping approved appointment exists ❌" });
      }
    }

    appointment.status = status;
    await appointment.save();

    res.json({ message: "Status updated ✅", appointment });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ✅ Patient cancel appointment (only if not approved)
router.patch("/:id/cancel", protect, async (req, res) => {
  try {
    if (req.user.role !== "PATIENT") {
      return res.status(403).json({ message: "Only patients can cancel" });
    }

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // ✅ Ensure patient cancels only their appointments
    if (appointment.patientId.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Not allowed" });
    }

    // ✅ Business rule: Patient cannot cancel after Approved
    if (appointment.status === "APPROVED") {
      return res.status(400).json({ message: "Cannot cancel after approval ❌" });
    }

    appointment.status = "CANCELLED";
    await appointment.save();

    res.json({ message: "Appointment cancelled ✅", appointment });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
