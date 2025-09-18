// backend/server.js
require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const nodemailer = require("nodemailer");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// --- Mail Setup (Gmail App Password) ---
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER, // your Gmail
    pass: process.env.EMAIL_PASS, // Gmail App Password
  },
});

// --- Routes ---
app.get("/", (req, res) => {
  res.send("✅ IoT Safety Backend is running");
});

app.post("/alert", async (req, res) => {
  try {
    const { type, message } = req.body;
    console.log("🚨 ALERT RECEIVED:", type, message);

    // Send Email
    await transporter.sendMail({
      from: `"IoT Safety Alert" <${process.env.EMAIL_USER}>`,
      to: process.env.ADMIN_EMAIL, // who should receive alerts
      subject: `IoT Safety Alert: ${type}`,
      text: message,
    });

    console.log("📧 Email sent to", process.env.ADMIN_EMAIL);
    res.json({ ok: true, sent: true });
  } catch (err) {
    console.error("❌ Email failed:", err.message);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// --- Start Server ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`✅ Backend live at http://localhost:${PORT}`)
);
