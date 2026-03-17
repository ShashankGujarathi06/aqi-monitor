// ===== AQI Calculation (US EPA PM2.5 breakpoints) =====

function calculateAQI(pm25) {
  const breakpoints = [
    { lo: 0,    hi: 12,    aqiLo: 0,   aqiHi: 50  },
    { lo: 12.1, hi: 35.4,  aqiLo: 51,  aqiHi: 100 },
    { lo: 35.5, hi: 55.4,  aqiLo: 101, aqiHi: 150 },
    { lo: 55.5, hi: 150.4, aqiLo: 151, aqiHi: 200 },
    { lo: 150.5,hi: 250.4, aqiLo: 201, aqiHi: 300 },
    { lo: 250.5,hi: 500.4, aqiLo: 301, aqiHi: 500 }
  ];

  for (const bp of breakpoints) {
    if (pm25 >= bp.lo && pm25 <= bp.hi) {
      return Math.round(((bp.aqiHi - bp.aqiLo) / (bp.hi - bp.lo)) * (pm25 - bp.lo) + bp.aqiLo);
    }
  }
  return pm25 > 500 ? 500 : 0;
}

function getAQIStatus(aqi) {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "Poor";
  if (aqi <= 200) return "Unhealthy";
  if (aqi <= 300) return "Severe";
  return "Hazardous";
}

function getAQIColor(aqi) {
  if (aqi <= 50) return "#22c55e";
  if (aqi <= 100) return "#eab308";
  if (aqi <= 150) return "#f97316";
  if (aqi <= 200) return "#ef4444";
  if (aqi <= 300) return "#a855f7";
  return "#7f1d1d";
}

function getAQIBg(aqi) {
  if (aqi <= 50) return "rgba(34,197,94,0.15)";
  if (aqi <= 100) return "rgba(234,179,8,0.15)";
  if (aqi <= 150) return "rgba(249,115,22,0.15)";
  if (aqi <= 200) return "rgba(239,68,68,0.15)";
  if (aqi <= 300) return "rgba(168,85,247,0.15)";
  return "rgba(127,29,29,0.25)";
}

// ===== AQI Preview (live as user types PM2.5) =====

function updateAQIPreview() {
  const pm25Input = document.getElementById("pm25");
  const preview = document.getElementById("aqiPreview");
  const valueEl = document.getElementById("aqiPreviewValue");
  const statusEl = document.getElementById("aqiPreviewStatus");

  const pm25 = parseFloat(pm25Input.value);
  if (isNaN(pm25) || pm25 < 0) {
    preview.classList.remove("visible");
    return;
  }

  const aqi = calculateAQI(pm25);
  const status = getAQIStatus(aqi);
  const color = getAQIColor(aqi);

  valueEl.textContent = aqi;
  valueEl.style.color = color;
  statusEl.textContent = status;
  statusEl.style.color = color;
  preview.classList.add("visible");
}

// ===== Geolocation Auto-Fill =====

async function autoLocate() {
  const btn = document.querySelector(".btn-locate");
  btn.textContent = "⏳ Locating...";
  btn.disabled = true;

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const lat = position.coords.latitude.toFixed(6);
      const lng = position.coords.longitude.toFixed(6);

      document.getElementById("lat").value = lat;
      document.getElementById("lng").value = lng;

      // Reverse geocode using Nominatim
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=14`
        );
        const data = await res.json();
        if (data.display_name) {
          // Extract a short place name
          const parts = data.display_name.split(",");
          const placeName = parts.slice(0, 3).map(s => s.trim()).join(", ");
          document.getElementById("placeName").value = placeName;
        }
      } catch (err) {
        console.log("Reverse geocode failed, user can type manually");
      }

      btn.textContent = "✅ Located!";
      setTimeout(() => {
        btn.textContent = "📍 Use My Location";
        btn.disabled = false;
      }, 2000);
    },
    (error) => {
      alert("Location access denied. Please enable GPS permissions or enter coordinates manually.");
      btn.textContent = "📍 Use My Location";
      btn.disabled = false;
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

// ===== Submit Reading =====

async function submitReading(event) {
  event.preventDefault();

  const btn = document.getElementById("submitBtn");
  const feedback = document.getElementById("submitFeedback");
  feedback.className = "submit-feedback";
  feedback.style.display = "none";

  const placeName = document.getElementById("placeName").value.trim();
  const lat = parseFloat(document.getElementById("lat").value);
  const lng = parseFloat(document.getElementById("lng").value);
  const pm25 = parseFloat(document.getElementById("pm25").value);
  const pm10 = parseFloat(document.getElementById("pm10").value) || null;
  const temperature = parseFloat(document.getElementById("temperature").value) || null;
  const humidity = parseFloat(document.getElementById("humidity").value) || null;

  if (!placeName || isNaN(lat) || isNaN(lng) || isNaN(pm25)) {
    feedback.textContent = "❌ Please fill in all required fields (Location, Lat, Lng, PM2.5).";
    feedback.className = "submit-feedback error";
    return;
  }

  btn.textContent = "⏳ Submitting...";
  btn.disabled = true;

  try {
    const res = await fetch("/api/aqi/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ placeName, lat, lng, pm25, pm10, temperature, humidity })
    });

    const data = await res.json();

    if (res.ok && data.success) {
      feedback.textContent = `✅ Reading submitted! AQI: ${data.record.aqi} (${data.record.status})`;
      feedback.className = "submit-feedback success";
      document.getElementById("contributeForm").reset();
      document.getElementById("aqiPreview").classList.remove("visible");
      loadMySubmissions(); // Refresh the list
    } else {
      feedback.textContent = `❌ ${data.error || "Failed to submit. Are you logged in?"}`;
      feedback.className = "submit-feedback error";
    }
  } catch (err) {
    feedback.textContent = "❌ Could not connect to server. Make sure you're logged in.";
    feedback.className = "submit-feedback error";
  }

  btn.textContent = "🚀 Submit Reading";
  btn.disabled = false;
}

// ===== Load My Submissions =====

async function loadMySubmissions() {
  const container = document.getElementById("submissionList");

  try {
    const res = await fetch("/api/aqi/my");
    const data = await res.json();

    if (!res.ok) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🔒</div>
          <p>Please <a href="login.html" style="color:var(--accent-light)">log in</a> to see your submissions.</p>
        </div>`;
      return;
    }

    if (data.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📡</div>
          <p>No submissions yet. Submit your first reading above!</p>
        </div>`;
      return;
    }

    let html = "";
    data.forEach(item => {
      const color = getAQIColor(item.aqi);
      const bg = getAQIBg(item.aqi);
      const date = new Date(item.timestamp).toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
      });

      html += `
        <div class="submission-row">
          <div class="submission-place">
            <div class="submission-place-name">${item.placeName}</div>
            <div class="submission-place-coords">${item.location.lat.toFixed(4)}, ${item.location.lng.toFixed(4)}</div>
          </div>
          <span class="submission-aqi" style="background:${bg};color:${color};">${item.aqi}</span>
          <span class="submission-date">${date}</span>
        </div>`;
    });

    container.innerHTML = html;
  } catch (err) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">⚠️</div>
        <p>Could not load submissions. Server may be offline.</p>
      </div>`;
  }
}

// Auto-load on page ready
document.addEventListener("DOMContentLoaded", loadMySubmissions);
