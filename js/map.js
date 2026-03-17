const mapToken = "957042073c6e47c7db858dec0650050cd0bdf3a8";

// Initialize map centered on India
var map = L.map('map').setView([13.887, 76.761], 5);

// Dark base tiles
L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
  maxZoom: 19,
  attribution: '&copy; CARTO'
}).addTo(map);

// WAQI real-time AQI tile overlay — shows all stations worldwide
L.tileLayer('https://tiles.waqi.info/tiles/usepa-aqi/{z}/{x}/{y}.png?token=' + mapToken, {
  maxZoom: 19,
  attribution: '&copy; <a href="https://waqi.info">WAQI</a>'
}).addTo(map);

// Major cities for the ranking table
const cities = [
  { name: "Delhi", flag: "🇮🇳" },
  { name: "Hyderabad", flag: "🇮🇳" },
  { name: "Mumbai", flag: "🇮🇳" },
  { name: "Kolkata", flag: "🇮🇳" },
  { name: "Bangalore", flag: "🇮🇳" },
  { name: "Chennai", flag: "🇮🇳" },
  { name: "London", flag: "🇬🇧" },
  { name: "New York", flag: "🇺🇸" },
  { name: "Beijing", flag: "🇨🇳" },
  { name: "Tokyo", flag: "🇯🇵" },
  { name: "Sydney", flag: "🇦🇺" },
  { name: "Dubai", flag: "🇦🇪" },
  { name: "Bangkok", flag: "🇹🇭" },
  { name: "Lahore", flag: "🇵🇰" },
  { name: "Dhaka", flag: "🇧🇩" },
  { name: "Seoul", flag: "🇰🇷" },
  { name: "Jakarta", flag: "🇮🇩" },
  { name: "Cairo", flag: "🇪🇬" },
  { name: "Moscow", flag: "🇷🇺" },
  { name: "Paris", flag: "🇫🇷" }
];

let cityResults = [];

// Fetch all cities for ranking table
async function loadAllCities() {
  const promises = cities.map(async city => {
    try {
      const res = await fetch(`https://api.waqi.info/feed/${city.name}/?token=${mapToken}`);
      const data = await res.json();
      if (data.status !== "ok") return null;
      return { name: city.name, flag: city.flag, aqi: data.data.aqi };
    } catch (err) {
      console.error(`Error fetching ${city.name}:`, err);
      return null;
    }
  });

  const results = await Promise.all(promises);
  cityResults = results.filter(r => r !== null);
  cityResults.sort((a, b) => b.aqi - a.aqi);

  document.getElementById("stationCount").textContent = cityResults.length;
  buildRankingTable();
  buildHighlights();
}

function buildRankingTable() {
  const container = document.getElementById("cityRankingTable");
  if (cityResults.length === 0) {
    container.innerHTML = '<div class="loading-spinner">No data available</div>';
    return;
  }

  const top10 = cityResults.slice(0, 10);
  let html = `<table class="ranking-table">
    <tr><th>#</th><th>Major City</th><th style="text-align:right;">AQI US</th></tr>`;

  top10.forEach((city, i) => {
    const color = getMapAQIColor(city.aqi);
    const bg = getMapAQIBg(city.aqi);
    html += `<tr>
      <td class="rank-num">${i + 1}</td>
      <td><div class="city-name"><span class="city-flag">${city.flag}</span> ${city.name}</div></td>
      <td style="text-align:right;"><span class="aqi-badge" style="background:${bg};color:${color};">${city.aqi}</span></td>
    </tr>`;
  });

  html += '</table>';
  container.innerHTML = html;
}

function buildHighlights() {
  const mostPollutedEl = document.getElementById("mostPolluted");
  const cleanestEl = document.getElementById("cleanestCity");
  if (cityResults.length === 0) return;

  const worst = cityResults[0];
  const best = cityResults[cityResults.length - 1];

  mostPollutedEl.innerHTML = `
    <div class="highlight-row">
      <span class="label-tag live-tag">Live</span>
      <div class="city-info">${worst.flag} <strong>${worst.name}</strong></div>
      <span class="aqi-badge" style="background:${getMapAQIBg(worst.aqi)};color:${getMapAQIColor(worst.aqi)};">${worst.aqi}</span>
    </div>`;

  cleanestEl.innerHTML = `
    <div class="highlight-row">
      <span class="label-tag live-tag">Live</span>
      <div class="city-info">${best.flag} <strong>${best.name}</strong></div>
      <span class="aqi-badge" style="background:${getMapAQIBg(best.aqi)};color:${getMapAQIColor(best.aqi)};">${best.aqi}</span>
    </div>`;
}

function getMapAQIColor(aqi) {
  if (aqi <= 50) return "#22c55e";
  if (aqi <= 100) return "#eab308";
  if (aqi <= 150) return "#f97316";
  if (aqi <= 200) return "#ef4444";
  if (aqi <= 300) return "#a855f7";
  return "#7f1d1d";
}

function getMapAQIBg(aqi) {
  if (aqi <= 50) return "rgba(34,197,94,0.15)";
  if (aqi <= 100) return "rgba(234,179,8,0.15)";
  if (aqi <= 150) return "rgba(249,115,22,0.15)";
  if (aqi <= 200) return "rgba(239,68,68,0.15)";
  if (aqi <= 300) return "rgba(168,85,247,0.15)";
  return "rgba(127,29,29,0.25)";
}

// ===== Crowd-Sourced Community Markers =====

async function loadCommunityReadings() {
  try {
    const res = await fetch("/api/aqi");
    const data = await res.json();

    if (!Array.isArray(data) || data.length === 0) return;

    let communityCount = 0;

    data.forEach(reading => {
      if (!reading.location || !reading.location.lat || !reading.location.lng) return;

      const color = getMapAQIColor(reading.aqi);
      const marker = L.circleMarker([reading.location.lat, reading.location.lng], {
        radius: 10,
        fillColor: color,
        color: "#ffffff",
        weight: 2,
        opacity: 0.9,
        fillOpacity: 0.8
      }).addTo(map);

      const contributor = reading.submittedBy ? reading.submittedBy.name : "Anonymous";
      const date = new Date(reading.timestamp).toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
      });

      marker.bindPopup(`
        <div style="font-family:Inter,sans-serif;min-width:180px;">
          <div style="font-size:11px;color:#22c55e;font-weight:600;margin-bottom:4px;">👥 Community Reading</div>
          <div style="font-size:15px;font-weight:700;margin-bottom:6px;">${reading.placeName}</div>
          <div style="font-size:28px;font-weight:800;color:${color};line-height:1;">${reading.aqi}</div>
          <div style="font-size:12px;color:${color};font-weight:600;margin-bottom:8px;">${reading.status}</div>
          <div style="font-size:12px;color:#94a3b8;line-height:1.6;">
            PM2.5: <strong style="color:#e2e8f0;">${reading.pm25}</strong> μg/m³<br>
            ${reading.pm10 ? `PM10: <strong style="color:#e2e8f0;">${reading.pm10}</strong> μg/m³<br>` : ''}
            ${reading.temperature ? `Temp: <strong style="color:#e2e8f0;">${reading.temperature}°C</strong><br>` : ''}
            ${reading.humidity ? `Humidity: <strong style="color:#e2e8f0;">${reading.humidity}%</strong><br>` : ''}
          </div>
          <div style="font-size:11px;color:#64748b;margin-top:6px;border-top:1px solid #2d3748;padding-top:6px;">
            By: ${contributor} · ${date}
          </div>
        </div>
      `);

      communityCount++;
    });

    // Update station count to include community readings
    if (communityCount > 0) {
      const countEl = document.getElementById("stationCount");
      if (countEl) {
        const existing = parseInt(countEl.textContent) || 0;
        countEl.textContent = existing + communityCount;
      }
    }
  } catch (err) {
    console.log("Community readings not available (server may be offline)");
  }
}

// Auto-load
loadAllCities();
loadCommunityReadings();