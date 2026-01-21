const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    date: { type: String, required: true },     // ex: "2026-01-20"
    timeSlot: { type: String, required: true }, // ex: "10:00 AM"

    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "COMPLETED", "CANCELLED"],
      default: "PENDING",
    },
  },
  { timestamps: true }
);

// ✅ Prevent duplicate booking same doctor+date+timeSlot
appointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1 }, { unique: true });

module.exports = mongoose.model("Appointment", appointmentSchema);
