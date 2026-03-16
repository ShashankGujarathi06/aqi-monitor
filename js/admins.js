// ===== Admins Page JS =====
document.addEventListener("DOMContentLoaded", () => {
  loadAdmins();

  // Handle Add Admin form
  const addBtn = document.querySelector(".settings-card .primary");
  if (addBtn) {
    addBtn.addEventListener("click", addAdmin);
  }
});

async function loadAdmins() {
  try {
    const res = await fetch("/api/admins");
    const data = await res.json();

    if (data.admins) {
      renderAdmins(data.admins);
    }
  } catch (err) {
    console.error("Failed to load admins:", err);
  }
}

function renderAdmins(admins) {
  const container = document.querySelector(".admin-list");
  if (!container) return;

  container.innerHTML = admins.map(admin => {
    const initial = admin.name ? admin.name.charAt(0).toUpperCase() : "?";
    const colors = {
      "super-admin": { gradient: "linear-gradient(135deg,#1c5d3a,#22c55e)", badge: "role-super", label: "Super Admin" },
      "admin": { gradient: "linear-gradient(135deg,#3b82f6,#60a5fa)", badge: "role-admin", label: "Admin" },
      "viewer": { gradient: "linear-gradient(135deg,#a855f7,#c084fc)", badge: "role-viewer", label: "Viewer" },
      "user": { gradient: "linear-gradient(135deg,#f97316,#fb923c)", badge: "role-admin", label: "User" }
    };
    const style = colors[admin.role] || colors["user"];

    return `
      <div class="admin-row" data-id="${admin._id}">
        <div class="admin-avatar" style="background:${style.gradient};">${initial}</div>
        <div class="admin-info">
          <div class="admin-name">${admin.name}</div>
          <div class="admin-email">${admin.email}</div>
        </div>
        <span class="role-badge ${style.badge}">${style.label}</span>
        <div class="admin-actions">
          <button class="btn-icon" title="Edit">✏️</button>
          <button class="btn-icon btn-icon-danger" title="Remove" onclick="removeAdmin('${admin._id}')">🗑️</button>
        </div>
      </div>
    `;
  }).join("");
}

async function addAdmin() {
  const inputs = document.querySelectorAll(".settings-card .form-group input, .settings-card .form-group select");
  const name = inputs[0]?.value.trim();
  const email = inputs[1]?.value.trim();
  const role = inputs[2]?.value || "admin";
  const location = inputs[3]?.value.trim() || "";

  if (!name || !email) {
    alert("Name and email are required");
    return;
  }

  try {
    const res = await fetch("/api/admins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, role: role.toLowerCase().replace(" ", "-"), location })
    });

    const data = await res.json();

    if (data.success) {
      inputs.forEach(i => { if (i.tagName === "INPUT") i.value = ""; });
      loadAdmins();
    } else {
      alert(data.error || "Failed to add admin");
    }
  } catch (err) {
    alert("Failed to add admin");
  }
}

async function removeAdmin(id) {
  if (!confirm("Are you sure you want to remove this admin?")) return;

  try {
    const res = await fetch(`/api/admins/${id}`, { method: "DELETE" });
    const data = await res.json();

    if (data.success) {
      loadAdmins();
    } else {
      alert(data.error || "Failed to remove admin");
    }
  } catch (err) {
    alert("Failed to remove admin");
  }
}
