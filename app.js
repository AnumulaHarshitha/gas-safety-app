// ---------- Request Notification Permission on Load ----------
document.addEventListener("DOMContentLoaded", () => {
  if ("Notification" in window) {
    Notification.requestPermission().then(permission => {
      console.log("Notification permission:", permission);
    });
  }
});

// ---------- Stop All Alarms ----------
function stopAllAlarms() {
  const sounds = document.querySelectorAll("audio");
  sounds.forEach(sound => {
    sound.pause();
    sound.currentTime = 0;
  });
}

// ---------- Show Notification ----------
function showNotification(message) {
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("IoT Safety Alert 🚨", {
      body: message,
      icon: "warning.png"
    });
  } else {
    console.log("Notification blocked:", message);
  }
  showBanner(message);
}

// ---------- Show In-Page Banner ----------
function showBanner(message) {
  let banner = document.getElementById("alert-banner");
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "alert-banner";
    banner.style.position = "fixed";
    banner.style.top = "0";
    banner.style.left = "0";
    banner.style.width = "100%";
    banner.style.padding = "15px";
    banner.style.fontSize = "18px";
    banner.style.fontWeight = "bold";
    banner.style.color = "white";
    banner.style.textAlign = "center";
    banner.style.zIndex = "9999";
    banner.style.boxShadow = "0 2px 6px rgba(0,0,0,0.3)";
    document.body.appendChild(banner);
  }

  banner.textContent = message;
  banner.style.backgroundColor = "red";

  setTimeout(() => { if (banner) banner.remove(); }, 5000);
}

// ---------- Fallback Beep ----------
function playFallbackBeep(duration = 1000, freq = 880) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = freq;
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    setTimeout(() => { o.stop(); ctx.close(); }, duration);
  } catch (e) {}
}

// ---------- Random Value Generator ----------
function getRandomValue(min, max) {
  return Math.floor(Math.random() * (max - min + 1) + min);
}

// ---------- Send Alert to Backend ----------
function sendEmergencyAlert(type, message) {
  fetch("http://localhost:5000/alert", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, message })
  })
  .then(res => res.json())
  .then(data => console.log("Alert sent:", data))
  .catch(err => console.error("Error sending alert:", err));
}

// ---------- Play Specific Alarm + Ask User to Call ----------
function playAlarm(id, message, type = null) {
  // stop old alarms before playing a new one
  stopAllAlarms();

  const alarm = document.getElementById(id);
  if (alarm) {
    alarm.play().catch(() => playFallbackBeep());
  }

  showNotification(message);

  if (type) {
    showCallOptions(type, message);
    sendEmergencyAlert(type, message);
  }
}

// ---------- Show Call Options ----------
function showCallOptions(type, message) {
  let callBox = document.getElementById("call-options");
  if (!callBox) {
    callBox = document.createElement("div");
    callBox.id = "call-options";
    callBox.style.position = "fixed";
    callBox.style.bottom = "10px";
    callBox.style.right = "10px";
    callBox.style.background = "#fff";
    callBox.style.padding = "15px";
    callBox.style.border = "2px solid red";
    callBox.style.borderRadius = "10px";
    callBox.style.boxShadow = "0 2px 6px rgba(0,0,0,0.3)";
    callBox.style.zIndex = "9999";
    document.body.appendChild(callBox);
  }

  callBox.innerHTML = `<strong>${message}</strong><br><br>`;

  if (type === "flame") {
    callBox.innerHTML += `<a href="tel:101" style="display:block;margin:5px 0;color:red;font-weight:bold;">📞 Call Fire Station (101)</a>`;
  }
  if (type === "gas") {
    callBox.innerHTML += `<a href="tel:108" style="display:block;margin:5px 0;color:blue;font-weight:bold;">🚑 Call Ambulance (108)</a>`;
  }
  if (type === "pir") {
    callBox.innerHTML += `<a href="tel:+911234567890" style="display:block;margin:5px 0;color:green;font-weight:bold;">🏥 Call Hospital</a>`;
  }

  callBox.innerHTML += `<button onclick="document.getElementById('call-options').remove()">❌ Close</button>`;
}

// ---------- Chart Setup ----------
const ctx = document.getElementById("sensorChart").getContext("2d");
const sensorChart = new Chart(ctx, {
  type: "line",
  data: {
    labels: [],
    datasets: [
      { label: "MQ-2", data: [], borderColor: "red", fill: false },
      { label: "MQ-7", data: [], borderColor: "blue", fill: false },
      { label: "MQ-135", data: [], borderColor: "green", fill: false },
      { label: "Dust", data: [], borderColor: "orange", fill: false }
    ]
  },
  options: { responsive: true, scales: { y: { beginAtZero: true } } }
});

// ---------- Update Dashboard ----------
function updateDashboard() {
  let mq2 = getRandomValue(100, 800);
  let mq7 = getRandomValue(50, 400);
  let mq135 = getRandomValue(100, 600);
  let dust = getRandomValue(10, 300);
  let pir = Math.random() > 0.5 ? "Motion Detected" : "No Motion";
  let flame = Math.random() > 0.8 ? "🔥 Fire Detected" : "No Fire";

  document.querySelector("#mq2 .value").textContent = mq2;
  document.querySelector("#mq7 .value").textContent = mq7;
  document.querySelector("#mq135 .value").textContent = mq135;
  document.querySelector("#dust .value").textContent = dust;
  document.querySelector("#pir .value").textContent = pir;
  document.querySelector("#flame .value").textContent = flame;

  updateBar("bar-mq2", mq2 / 10);
  updateBar("bar-mq7", mq7 / 4);
  updateBar("bar-mq135", mq135 / 6);
  updateBar("bar-dust", dust / 3);

  let message = "System Status: Safe ✅";
  let color = "green";

  if (pir === "Motion Detected" && mq2 > 600) {
    message = "🚨 VERY DANGEROUS: PIR + Gas Leak!";
    color = "red";
    playAlarm("alarm-verydanger", message, "gas");
  } else if (mq2 > 600) {
    message = "⚠️ MQ-2 Gas Leak!";
    color = "red";
    playAlarm("alarm-mq2", message, "gas");
  } else if (mq7 > 300) {
    message = "⚠️ MQ-7 CO Detected!";
    color = "red";
    playAlarm("alarm-mq7", message, "gas");
  } else if (mq135 > 500) {
    message = "⚠️ MQ-135 Poor Air Quality!";
    color = "red";
    playAlarm("alarm-mq135", message, "gas");
  } else if (dust > 250) {
    message = "⚠️ High Dust Levels!";
    color = "red";
    playAlarm("alarm-dust", message);
  } else if (pir === "Motion Detected") {
    message = "⚠️ PIR Motion Detected!";
    color = "red";
    playAlarm("alarm-pir", message, "pir");
  } else if (flame === "🔥 Fire Detected") {
    message = "🔥 Fire Detected!";
    color = "red";
    playAlarm("alarm-flame", message, "flame");
  }

  let alertBox = document.getElementById("alert-message");
  alertBox.textContent = message;
  alertBox.style.color = color;

  sensorChart.data.labels.push(new Date().toLocaleTimeString());
  sensorChart.data.datasets[0].data.push(mq2);
  sensorChart.data.datasets[1].data.push(mq7);
  sensorChart.data.datasets[2].data.push(mq135);
  sensorChart.data.datasets[3].data.push(dust);

  if (sensorChart.data.labels.length > 10) {
    sensorChart.data.labels.shift();
    sensorChart.data.datasets.forEach(ds => ds.data.shift());
  }

  sensorChart.update();
}

// ---------- Update Progress Bar ----------
function updateBar(id, percent) {
  const bar = document.getElementById(id);
  if (bar) {
    bar.style.width = percent + "%";
    if (percent < 30) bar.style.background = "green";
    else if (percent < 70) bar.style.background = "orange";
    else bar.style.background = "red";
  }
}

setInterval(updateDashboard, 5000);
