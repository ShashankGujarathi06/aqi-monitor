const token = "957042073c6e47c7db858dec0650050cd0bdf3a8";

let chart;

// ===== AQI Helper Functions =====

function getAQILevel(aqi) {
  if (aqi <= 50) return { label: "Good", class: "aqi-good", bgClass: "aqi-good-bg" };
  if (aqi <= 100) return { label: "Moderate", class: "aqi-moderate", bgClass: "aqi-moderate-bg" };
  if (aqi <= 150) return { label: "Poor", class: "aqi-poor", bgClass: "aqi-poor-bg" };
  if (aqi <= 200) return { label: "Unhealthy", class: "aqi-unhealthy", bgClass: "aqi-unhealthy-bg" };
  if (aqi <= 300) return { label: "Severe", class: "aqi-severe", bgClass: "aqi-severe-bg" };
  return { label: "Hazardous", class: "aqi-hazardous", bgClass: "aqi-hazardous-bg" };
}

function getAQIColor(aqi) {
  if (aqi <= 50) return "#22c55e";
  if (aqi <= 100) return "#eab308";
  if (aqi <= 150) return "#f97316";
  if (aqi <= 200) return "#ef4444";
  if (aqi <= 300) return "#a855f7";
  return "#7f1d1d";
}

function getScalePosition(aqi) {
  if (aqi <= 50) return (aqi / 50) * 16.6;
  if (aqi <= 100) return 16.6 + ((aqi - 50) / 50) * 16.6;
  if (aqi <= 150) return 33.2 + ((aqi - 100) / 50) * 16.8;
  if (aqi <= 200) return 50 + ((aqi - 150) / 50) * 16.6;
  if (aqi <= 300) return 66.6 + ((aqi - 200) / 100) * 16.6;
  return Math.min(83.2 + ((aqi - 300) / 200) * 16.8, 100);
}

// ===== Health Advice Logic =====

function getHealthAdvice(aqi) {
  if (aqi <= 50) return {
    emoji: "🌱",
    title: "Air is Clean!",
    desc: "Air quality is satisfactory, and air pollution poses little or no risk. Enjoy your outdoor activities!",
    outdoor: "Great day for outdoor activities and exercise.",
    mask: "No mask needed. Breathe freely!",
    ventilation: "Open windows for fresh air circulation.",
    sensitive: "No precautions needed for any group."
  };
  if (aqi <= 100) return {
    emoji: "😊",
    title: "Moderate Quality",
    desc: "Air quality is acceptable. There may be a risk for some people, particularly those who are unusually sensitive.",
    outdoor: "Outdoor activities are fine for most people.",
    mask: "Generally not needed, optional for sensitive groups.",
    ventilation: "Ventilation is fine, monitor if sensitive.",
    sensitive: "Unusually sensitive people should reduce prolonged outdoor exertion."
  };
  if (aqi <= 150) return {
    emoji: "😷",
    title: "Unhealthy for Sensitive",
    desc: "Members of sensitive groups may experience health effects. The general public is less likely to be affected.",
    outdoor: "Reduce prolonged outdoor exertion if sensitive.",
    mask: "Consider wearing a mask if outdoors for extended periods.",
    ventilation: "Keep windows closed during peak pollution hours.",
    sensitive: "Children, elderly, and those with respiratory issues should limit outdoor time."
  };
  if (aqi <= 200) return {
    emoji: "⚠️",
    title: "Unhealthy Air",
    desc: "Everyone may begin to experience health effects. Members of sensitive groups may experience more serious effects.",
    outdoor: "Limit outdoor exercise. Move activities indoors.",
    mask: "Wear an N95 mask when going outside.",
    ventilation: "Keep windows and doors closed. Use air purifiers.",
    sensitive: "All sensitive groups should avoid outdoor activities entirely."
  };
  if (aqi <= 300) return {
    emoji: "🚨",
    title: "Very Unhealthy!",
    desc: "Health alert: The risk of health effects is increased for everyone. Avoid outdoor activities.",
    outdoor: "Avoid all outdoor physical activities.",
    mask: "N95/N99 mask is essential if you must go outside.",
    ventilation: "Seal windows. Run HEPA air purifiers continuously.",
    sensitive: "Everyone should stay indoors, especially children and elderly."
  };
  return {
    emoji: "☠️",
    title: "Hazardous!",
    desc: "Health warning of emergency conditions. The entire population is likely to be affected by serious health effects.",
    outdoor: "Do NOT go outside unless absolutely necessary.",
    mask: "Professional-grade respirator required outdoors.",
    ventilation: "All openings sealed. Air purifiers on maximum.",
    sensitive: "EMERGENCY: Evacuate if possible. Seek medical attention if symptoms appear."
  };
}

// ===== Main AQI Fetch =====

async function getAQI() {
  let city = document.getElementById("city").value.trim();
  if (!city) return;

  let url = `https://api.waqi.info/feed/${city}/?token=${token}`;

  try {
    let response = await fetch(url);
    let data = await response.json();

    if (data.status !== "ok") {
      alert("City not found. Please try another city name.");
      return;
    }

    displayAQIData(data.data, city);
  } catch (error) {
    alert("Failed to fetch AQI data. Please try again.");
    console.error(error);
  }
}

async function getLocationAQI() {
  navigator.geolocation.getCurrentPosition(async position => {
    let lat = position.coords.latitude;
    let lon = position.coords.longitude;

    let url = `https://api.waqi.info/feed/geo:${lat};${lon}/?token=${token}`;

    try {
      let response = await fetch(url);
      let data = await response.json();

      if (data.status === "ok") {
        let cityName = data.data.city ? data.data.city.name : "Your Location";
        displayAQIData(data.data, cityName);
      }
    } catch (error) {
      alert("Failed to fetch location AQI.");
      console.error(error);
    }
  }, () => {
    alert("Location access denied. Please enable location permissions.");
  });
}

// ===== Display Data =====

function displayAQIData(data, cityName) {
  let aqi = data.aqi;
  let level = getAQILevel(aqi);
  let color = getAQIColor(aqi);
  let cityDisplay = data.city ? data.city.name : cityName;

  // ---- AQI Card ----
  let aqiNum = document.getElementById("aqiNumber");
  aqiNum.textContent = aqi;
  aqiNum.style.color = color;

  // Update circle border
  let circle = document.getElementById("aqiCircle");
  circle.style.borderColor = color;
  circle.style.background = color + "15";

  // Location
  document.getElementById("aqiLocation").textContent = cityDisplay;

  // Status text
  let statusText = document.getElementById("aqiStatusText");
  statusText.textContent = level.label;
  statusText.style.color = color;

  // Scale pointer
  document.getElementById("scalePointer").style.left = getScalePosition(aqi) + "%";

  // ---- Pollutant Values ----
  let iaqi = data.iaqi || {};

  let pollutantMap = [
    { key: "pm25", id: "val-pm25" },
    { key: "pm10", id: "val-pm10" },
    { key: "co",   id: "val-co" },
    { key: "so2",  id: "val-so2" },
    { key: "no2",  id: "val-no2" },
    { key: "o3",   id: "val-o3" }
  ];

  pollutantMap.forEach(p => {
    let el = document.getElementById(p.id);
    if (el) {
      el.textContent = iaqi[p.key] ? iaqi[p.key].v : "--";
      if (iaqi[p.key]) {
        el.style.color = getAQIColor(iaqi[p.key].v);
      }
    }
  });

  // ---- Health Advice ----
  let advice = getHealthAdvice(aqi);
  document.getElementById("healthEmoji").textContent = advice.emoji;
  document.getElementById("healthTitle").textContent = advice.title;
  document.getElementById("healthTitle").style.color = color;
  document.getElementById("healthDesc").textContent = advice.desc;
  document.getElementById("tip-outdoor").textContent = advice.outdoor;
  document.getElementById("tip-mask").textContent = advice.mask;
  document.getElementById("tip-ventilation").textContent = advice.ventilation;
  document.getElementById("tip-sensitive").textContent = advice.sensitive;

  // ---- Chart ----
  drawChart(data);

  // ---- Save to history ----
  saveToHistory(data, cityDisplay, level.label);
}

// ===== Save to History =====

async function saveToHistory(data, city, status) {
  try {
    let iaqi = data.iaqi || {};
    await fetch("/api/history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        city: city,
        aqi: data.aqi,
        status: status,
        pollutants: {
          pm25: iaqi.pm25 ? iaqi.pm25.v : null,
          pm10: iaqi.pm10 ? iaqi.pm10.v : null,
          co: iaqi.co ? iaqi.co.v : null,
          so2: iaqi.so2 ? iaqi.so2.v : null,
          no2: iaqi.no2 ? iaqi.no2.v : null,
          o3: iaqi.o3 ? iaqi.o3.v : null
        }
      })
    });
  } catch (err) {
    console.log("History save skipped (server may not be running)");
  }
}

// ===== Chart =====

function drawChart(data) {
  let ctx = document.getElementById("aqiChart");
  if (!ctx) return;
  if (chart) chart.destroy();

  let iaqi = data.iaqi || {};
  let labels = [];
  let values = [];
  let colors = [];

  let items = [
    { key: "pm25", label: "PM2.5", color: "#ef4444" },
    { key: "pm10", label: "PM10", color: "#f97316" },
    { key: "o3", label: "O3", color: "#22c55e" },
    { key: "no2", label: "NO2", color: "#eab308" },
    { key: "so2", label: "SO2", color: "#a855f7" },
    { key: "co", label: "CO", color: "#3b82f6" }
  ];

  items.forEach(item => {
    if (iaqi[item.key]) {
      labels.push(item.label);
      values.push(iaqi[item.key].v);
      colors.push(item.color);
    }
  });

  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [{
        label: "Pollutant Level",
        data: values,
        backgroundColor: colors.map(c => c + "40"),
        borderColor: colors,
        borderWidth: 2,
        borderRadius: 8,
        barThickness: 40
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: "rgba(255,255,255,0.06)" },
          ticks: { color: "#94a3b8" }
        },
        x: {
          grid: { display: false },
          ticks: { color: "#94a3b8", font: { weight: 600 } }
        }
      }
    }
  });
}

// ===== Profile Menu =====

function toggleMenu() {
  document.getElementById("profileDropdown").classList.toggle("show");
}

document.addEventListener("click", function (e) {
  let menu = document.querySelector(".profile-menu");
  if (menu && !menu.contains(e.target)) {
    let dd = document.getElementById("profileDropdown");
    if (dd) dd.classList.remove("show");
  }
});

async function logout() {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch (err) {
    // Server may not be running, continue logout
  }
  window.location.href = "login.html";
}