// ===== Devices Page JS =====
document.addEventListener("DOMContentLoaded", () => {
  loadDevices();

  // Handle Add Device form
  const addBtn = document.querySelector(".settings-card .primary");
  if (addBtn) {
    addBtn.addEventListener("click", addDevice);
  }
});

async function loadDevices() {
  try {
    const res = await fetch("/api/devices");
    const data = await res.json();

    if (data.devices) {
      renderDevices(data.devices);
    }
  } catch (err) {
    console.error("Failed to load devices:", err);
  }
}

function renderDevices(devices) {
  const container = document.querySelector(".device-list");
  if (!container) return;

  if (devices.length === 0) {
    container.innerHTML = `<div style="text-align:center;padding:30px;color:var(--text-muted);">No devices registered yet.</div>`;
    return;
  }

  container.innerHTML = devices.map(device => {
    const statusMap = {
      "online": { badge: "status-online", label: "● Online", icon: "📡", iconBg: "" },
      "expiring": { badge: "status-warning", label: "● Expiring", icon: "⚠️", iconBg: "background:rgba(234,179,8,0.15);color:#eab308;" },
      "offline": { badge: "status-offline", label: "● Offline", icon: "❌", iconBg: "background:rgba(239,68,68,0.15);color:#ef4444;" }
    };
    const s = statusMap[device.status] || statusMap["online"];

    return `
      <div class="device-row" data-id="${device._id}">
        <div class="device-icon-box" ${s.iconBg ? `style="${s.iconBg}"` : ""}>${s.icon}</div>
        <div class="device-info">
          <div class="device-name">${device.name}</div>
          <div class="device-id">${device.deviceId}</div>
        </div>
        <div class="device-meta">
          <div class="device-location">📍 ${device.location || "Unknown"}</div>
          <div class="device-type">${device.type}</div>
        </div>
        <span class="status-badge ${s.badge}">${s.label}</span>
        <div class="device-actions">
          <button class="btn-renew" onclick="renewDevice('${device._id}')">Renew</button>
          <button class="btn-icon btn-icon-danger" title="Remove" onclick="removeDevice('${device._id}')">🗑️</button>
        </div>
      </div>
    `;
  }).join("");
}

async function addDevice() {
  const inputs = document.querySelectorAll(".settings-card .form-group input, .settings-card .form-group select");
  const name = inputs[0]?.value.trim();
  const deviceId = inputs[1]?.value.trim();
  const location = inputs[2]?.value.trim() || "";
  const type = inputs[3]?.value || "AQI Sensor";

  if (!name || !deviceId) {
    alert("Device name and ID are required");
    return;
  }

  try {
    const res = await fetch("/api/devices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, deviceId, location, type })
    });

    const data = await res.json();

    if (data.success) {
      inputs.forEach(i => { if (i.tagName === "INPUT") i.value = ""; });
      loadDevices();
    } else {
      alert(data.error || "Failed to add device");
    }
  } catch (err) {
    alert("Failed to add device");
  }
}

async function renewDevice(id) {
  try {
    const res = await fetch(`/api/devices/${id}/renew`, { method: "PUT" });
    const data = await res.json();

    if (data.success) {
      loadDevices();
    } else {
      alert(data.error || "Failed to renew device");
    }
  } catch (err) {
    alert("Failed to renew device");
  }
}

async function removeDevice(id) {
  if (!confirm("Are you sure you want to remove this device?")) return;

  try {
    const res = await fetch(`/api/devices/${id}`, { method: "DELETE" });
    const data = await res.json();

    if (data.success) {
      loadDevices();
    } else {
      alert(data.error || "Failed to remove device");
    }
  } catch (err) {
    alert("Failed to remove device");
  }
}
