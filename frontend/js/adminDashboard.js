console.log("✅ adminDashboard.js loaded");

/* =========================
   CONFIG
========================= */
const API_BASE = "http://localhost:5001";
const adminToken = localStorage.getItem("adminToken");

if (!adminToken) {
  window.location.replace("admin-login.html");
}

/* =========================
   GLOBALS
========================= */
// ⚠️ ملاحظة: #bookingTable هو tbody وليس table
const table = document.getElementById("bookingTable"); // تغيير هنا
let allBookings = [];

// تحقق من تحميل العنصر
if (!table) {
  console.error("❌ Error: #bookingTable not found in DOM");
  // يمكن إضافة رسالة خطأ للمستخدم
  document.addEventListener('DOMContentLoaded', function() {
    const errorMsg = document.createElement('div');
    errorMsg.innerHTML = '<p style="color:red; padding:20px;">Error: Table element not found. Please check the HTML structure.</p>';
    document.querySelector('.card')?.appendChild(errorMsg);
  });
}

/* =========================
   SKELETON LOADING
========================= */
function showSkeleton() {
  if (!table) {
    console.error("❌ Cannot show skeleton: table is null");
    return;
  }
  
  table.innerHTML = `
    <tr>
      <td colspan="8" style="padding:30px; opacity:0.5; text-align:center">
        Loading bookings...
      </td>
    </tr>
  `;
}

/* =========================
   LOAD BOOKINGS (ADMIN)
========================= */
async function loadBookings() {
  console.log("🚀 loadBookings called");
  
  if (!table) {
    console.error("❌ Cannot load bookings: table element not found");
    return;
  }
  
  showSkeleton();

  try {
    const res = await fetch(`${API_BASE}/api/bookings`, {
      headers: {
        Authorization: "Bearer " + adminToken
      }
    });

    if (res.status === 401 || res.status === 403) {
      localStorage.removeItem("adminToken");
      window.location.href = "admin-login.html";
      return;
    }

    const data = await res.json();
    console.log("📦 bookings from API:", data);

    allBookings = data;
    renderBookings(allBookings);

  } catch (err) {
    console.error("❌ Load bookings error:", err);
    renderBookings([]);
  }
}

/* =========================
   RENDER BOOKINGS
========================= */
function renderBookings(bookings) {
  if (!table) {
    console.error("❌ Cannot render: table is null");
    return;
  }
  
  table.innerHTML = "";

  if (!bookings || bookings.length === 0) {
    table.innerHTML = `
      <tr>
        <td colspan="8" style="padding:30px; opacity:0.5; text-align:center">
          No bookings available
        </td>
      </tr>
    `;
    return;
  }

  bookings.forEach(b => {
    const row = document.createElement("tr");

    const telegramLink = b.telegram
      ? `<a href="https://t.me/${b.telegram.replace("@", "")}" target="_blank" style="color:#007bff; text-decoration:none;">
           ${b.telegram}
         </a>`
      : "-";

    row.innerHTML = `
      <td>${b.bookingId || 'N/A'}</td>
      <td>${b.name || 'N/A'}</td>
      <td>${b.email || 'N/A'}</td>
      <td>${b.phone || 'N/A'}</td>
      <td>${telegramLink}</td>
      <td>
        <span class="status ${b.status || 'pending'}">${b.status || 'pending'}</span>
      </td>
      <td>${b.createdAt ? new Date(b.createdAt).toLocaleDateString() : 'N/A'}</td>
      <td>
        <select class="action" onchange="updateStatus('${b._id}', this.value)" ${!b._id ? 'disabled' : ''}>
          <option value="pending" ${(b.status || 'pending') === "pending" ? "selected" : ""}>Pending</option>
          <option value="approved" ${b.status === "approved" ? "selected" : ""}>Approved</option>
          <option value="rejected" ${b.status === "rejected" ? "selected" : ""}>Rejected</option>
        </select>
      </td>
    `;

    table.appendChild(row);
  });
}

/* =========================
   UPDATE STATUS (ADMIN)
========================= */
async function updateStatus(id, status) {
  if (!id) {
    console.error("❌ Cannot update: booking ID is missing");
    return;
  }
  
  try {
    const res = await fetch(`${API_BASE}/api/bookings/${id}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + adminToken
      },
      body: JSON.stringify({ status })
    });

    if (!res.ok) {
      const error = await res.text();
      console.error("❌ Failed to update status:", error);
      alert("Failed to update status: " + error);
      return;
    }

    // تحديث البيانات المحلية
    allBookings = allBookings.map(b =>
      b._id === id ? { ...b, status } : b
    );

    // إعادة تطبيق الفلاتر
    applyFilters();

    console.log("✅ Status updated successfully");

  } catch (err) {
    console.error("❌ Update status error:", err);
    alert("Error updating status: " + err.message);
  }
}

/* =========================
   FILTERS
========================= */
function applyFilters() {
  const searchInput = document.getElementById("searchInput");
  const statusSelect = document.getElementById("statusFilter");

  const search = searchInput ? searchInput.value.toLowerCase() : "";
  const status = statusSelect ? statusSelect.value : "all";

  let filtered = allBookings.filter(b =>
    (b.bookingId && b.bookingId.toLowerCase().includes(search)) ||
    (b.name && b.name.toLowerCase().includes(search)) ||
    (b.email && b.email.toLowerCase().includes(search)) ||
    (b.telegram && b.telegram.toLowerCase().includes(search))
  );

  if (status !== "all") {
    filtered = filtered.filter(b => b.status === status);
  }

  renderBookings(filtered);
}

/* =========================
   EXPORT CSV
========================= */
function exportCSV() {
  if (!allBookings.length) {
    alert("No bookings to export");
    return;
  }

  const headers = [
    "Booking ID",
    "Name",
    "Email",
    "Phone",
    "Telegram",
    "Status",
    "Created"
  ];

  const rows = allBookings.map(b => [
    b.bookingId || '',
    b.name || '',
    b.email || '',
    b.phone || '',
    b.telegram || '',
    b.status || '',
    b.createdAt ? new Date(b.createdAt).toLocaleDateString() : ''
  ]);

  let csv = headers.join(",") + "\n";
  rows.forEach(r => {
    // الهروب من الفواصل في البيانات
    const escapedRow = r.map(field => {
      if (field.includes(',') || field.includes('"') || field.includes('\n')) {
        return `"${field.replace(/"/g, '""')}"`;
      }
      return field;
    });
    csv += escapedRow.join(",") + "\n";
  });

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `bookings_${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  URL.revokeObjectURL(url);
}

/* =========================
   LOGOUT
========================= */
function logout() {
  if (confirm("Are you sure you want to logout?")) {
    console.log("🚪 Logging out...");
    localStorage.removeItem("adminToken");
    window.location.replace("admin-login.html");
  }
}

/* =========================
   INIT - تحميل بعد اكتمال الصفحة
========================= */
document.addEventListener('DOMContentLoaded', function() {
  console.log("📄 DOM fully loaded");
  
  // إضافة event listeners للبحث
  document.getElementById('searchInput')?.addEventListener('input', applyFilters);
  document.getElementById('statusFilter')?.addEventListener('change', applyFilters);
  
  // تحميل البيانات بعد 500ms لضمان تحميل جميع العناصر
  setTimeout(() => {
    loadBookings();
    // تحديث البيانات كل 30 ثانية
    setInterval(loadBookings, 30000);
  }, 500);
});
