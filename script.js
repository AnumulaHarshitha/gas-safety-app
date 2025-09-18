// Connect WebSocket to backend (change port if different)
const ws = new WebSocket("ws://localhost:5000");

// When connected
ws.onopen = () => {
  console.log("✅ Connected to backend via WebSocket");
};

// When receiving data
ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);

  if (msg.type === "reading") {
    updateDashboard(msg.data);
  } else if (msg.type === "alert") {
    showAlert(msg.data.type, msg.data.message);
  }
};

// Update dashboard with sensor readings
function updateDashboard(data) {
  document.getElementById("mq2-value").innerText = data.mq2;
  document.getElementById("mq7-value").innerText = data.mq7;
  document.getElementById("mq135-value").innerText = data.mq135;
  document.getElementById("dust-value").innerText = data.dust;
  document.getElementById("pir-value").innerText = data.pir;
  document.getElementById("flame-value").innerText = data.flame;
  document.getElementById("timestamp").innerText = data.ts;

  // Example: animate bar fills
  setBar("mq2-bar", data.mq2);
  setBar("mq7-bar", data.mq7);
  setBar("mq135-bar", data.mq135);
  setBar("dust-bar", data.dust);
}

function setBar(id, value) {
  const bar = document.getElementById(id);
  if (bar) {
    bar.style.width = Math.min(value, 100) + "%";
  }
}

// Show alert popup
function showAlert(type, message) {
  alert(`🚨 ${type.toUpperCase()} ALERT: ${message}`);
}

// Example: Send alert manually from frontend
async function sendAlert(type, message) {
  await fetch("http://localhost:5000/alert", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, message }),
  });
  console.log("Alert sent:", type, message);
}
