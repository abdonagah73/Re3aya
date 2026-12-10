let user =
  JSON.parse(localStorage.getItem("re3aya_currentUser")) ||
  JSON.parse(sessionStorage.getItem("re3aya_currentUser"));
let bookings = JSON.parse(localStorage.getItem("re3aya_bookings")) || [];
let filter = "upcoming";
let today = new Date().toISOString().slice(0, 10);

if (!user) {
  window.location.href = "login.html";
}

function formatDate(date) {
  if (!date) return "-";
  return new Date(date + "T00:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function showUser() {
  document.getElementById("welcomeName").textContent = user.fullname.split(" ")[0];
  document.getElementById("profileName").textContent = user.fullname;
  document.getElementById("profileEmail").textContent = user.email;
  document.getElementById("profilePhone").textContent = user.phone;
  document.getElementById("profileCity").textContent = user.city || "-";
  document.getElementById("profileAddress").textContent = user.address || "-";
  document.getElementById("profileSince").textContent = user.createdAt ? formatDate(user.createdAt) : "-";
  document.getElementById("profileType").textContent = user.accountType == "nurse" ? "Nurse" : "Patient / Family";

  let avatar = document.getElementById("avatar");
  if (user.photo) {
    avatar.innerHTML = `<img src="${user.photo}" alt="${user.fullname}">`;
  } else {
    avatar.textContent = user.fullname.charAt(0).toUpperCase();
  }
}

function isUpcoming(b) {
  let status = b.status || "upcoming";
  return b.date >= today && status != "cancelled" && status != "completed";
}

function showStats() {
  document.getElementById("statTotal").textContent = bookings.length;
  document.getElementById("statUpcoming").textContent = bookings.filter(isUpcoming).length;
  document.getElementById("statCompleted").textContent = bookings.filter((b) => b.status == "completed").length;
}

function statusClass(status) {
  if (status == "pending") return "bg-warning-subtle text-warning-emphasis";
  if (status == "cancelled") return "bg-danger-subtle text-danger-emphasis";
  return "status-" + status;
}

function showBookings() {
  let list = document.getElementById("bookingsList");
  let result;

  if (filter == "upcoming") {
    result = bookings.filter(isUpcoming).sort((a, b) => a.date.localeCompare(b.date));
  } else {
    result = bookings.filter((b) => !isUpcoming(b)).sort((a, b) => b.date.localeCompare(a.date));
  }

  document.getElementById("emptyMsg").classList.toggle("d-none", result.length > 0);
  list.innerHTML = "";

  result.forEach((b) => {
    let status = b.status || "upcoming";
    let price = b.price || b.pricePerVisit || 0;
    list.innerHTML += `
      <div class="col-12 col-md-6">
        <div class="booking-card">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <h3>${b.service}</h3>
            <span class="status ${statusClass(status)}">${status.charAt(0).toUpperCase() + status.slice(1)}</span>
          </div>
          <p class="small text-muted mb-2">${b.nurseName}</p>
          <p class="small mb-1">Date: <strong>${formatDate(b.date)}</strong></p>
          <p class="small mb-1">Time: <strong>${b.time}</strong></p>
          <p class="small mb-0">Price: <strong>${price} EGP</strong></p>
        </div>
      </div>
    `;
  });
}

let editSection = document.getElementById("editSection");

document.getElementById("editBtn").addEventListener("click", () => {
  document.getElementById("fullname").value = user.fullname;
  document.getElementById("email").value = user.email;
  document.getElementById("phone").value = user.phone;
  document.getElementById("city").value = user.city || "";
  document.getElementById("address").value = user.address || "";
  editSection.classList.remove("d-none");
  editSection.scrollIntoView({ behavior: "smooth" });
});

document.getElementById("cancelBtn").addEventListener("click", () => {
  editSection.classList.add("d-none");
});

document.getElementById("profileForm").addEventListener("submit", (e) => {
  e.preventDefault();

  let oldEmail = user.email;
  user.fullname = document.getElementById("fullname").value.trim();
  user.email = document.getElementById("email").value.trim().toLowerCase();
  user.phone = document.getElementById("phone").value.trim();
  user.city = document.getElementById("city").value;
  user.address = document.getElementById("address").value.trim();

  if (localStorage.getItem("re3aya_currentUser")) {
    localStorage.setItem("re3aya_currentUser", JSON.stringify(user));
  } else {
    sessionStorage.setItem("re3aya_currentUser", JSON.stringify(user));
  }

  let users = JSON.parse(localStorage.getItem("re3aya_users")) || [];
  let idx = users.findIndex((u) => u.email.toLowerCase() === oldEmail.toLowerCase());
  if (idx !== -1) {
    users[idx] = Object.assign({}, users[idx], user);
    localStorage.setItem("re3aya_users", JSON.stringify(users));
  }

  showUser();
  editSection.classList.add("d-none");
});

document.querySelectorAll(".booking-tabs .nav-link").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".booking-tabs .nav-link").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    filter = tab.dataset.filter;
    showBookings();
  });
});

if (user) {
  showUser();
  showStats();
  showBookings();
}
