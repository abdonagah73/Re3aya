// Re3aya — Simple Nurses Directory Script
let allNurses = [];
let filteredNurses = [];
let currentPage = 1;
const PAGE_SIZE = 12;

const searchInput = document.getElementById("searchInput");
const genderFilter = document.getElementById("genderFilter");
const serviceFilter = document.getElementById("serviceFilter");
const statusAlert = document.getElementById("statusAlert");
const nursesGrid = document.getElementById("nursesGrid");
const emptyState = document.getElementById("emptyState");
const emptyResetBtn = document.getElementById("emptyResetBtn");
const paginationNav = document.getElementById("paginationNav");
const paginationList = document.getElementById("paginationList");
const directorySection = document.getElementById("directorySection");

function nurseCardHTML(n) {
  const isFemale = n.gender === "Female";
  const statusClass = n.available ? "status-available" : "status-busy";
  const statusText = n.available ? "Available" : "Busy";
  const statusIcon = n.available ? "bi-check-circle-fill" : "bi-clock-fill";
  const genderClass = isFemale ? "gender-female" : "gender-male";
  const genderIcon = isFemale ? "bi-gender-female" : "bi-gender-male";

  return `
    <div class="col-12 col-md-6 col-xl-4">
      <article class="nurse-card p-3 p-sm-4">
        <div class="d-flex align-items-start gap-3 mb-3">
          <img src="${n.photo}" alt="${n.name}" class="nurse-avatar" loading="lazy">
          <div class="flex-grow-1 min-w-0">
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-1 mb-1">
              <h2 class="h5 fw-bold mb-0 text-truncate">${n.name}</h2>
              <span class="status-badge ${statusClass}">
                <i class="bi ${statusIcon}" aria-hidden="true"></i>${statusText}
              </span>
            </div>
            <div class="d-flex flex-wrap align-items-center gap-2 small">
              <span class="gender-badge ${genderClass}">
                <i class="bi ${genderIcon}" aria-hidden="true"></i>${n.gender}
              </span>
              <span class="text-secondary">${n.age} yrs</span>
              <span class="nurse-rating">
                <i class="bi bi-star-fill text-warning me-1" aria-hidden="true"></i>${n.rating} (${n.reviewsCount})
              </span>
            </div>
          </div>
        </div>

        <div class="nurse-meta-row mb-3">
          <span class="specialty-pill">${n.specialty}</span>
          <span><i class="bi bi-briefcase-fill text-teal me-1" aria-hidden="true"></i>${n.experienceYears} yrs exp</span>
          <span><i class="bi bi-geo-alt-fill text-teal me-1" aria-hidden="true"></i>${n.city}</span>
        </div>

        <p class="nurse-bio mb-3">${n.bio}</p>

        <div class="mt-auto pt-3 border-top">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <a href="tel:${n.phone.replace(/\s+/g, "")}" class="nurse-phone-link">
              <i class="bi bi-telephone-fill me-1" aria-hidden="true"></i>${n.phone}
            </a>
            <div class="nurse-price">${n.pricePerVisit} EGP <span class="small fw-normal text-secondary">/ visit</span></div>
          </div>
          <a href="booking.html?id=${n.id}" class="btn btn-teal w-100 fw-semibold">
            <i class="bi bi-calendar-check me-2" aria-hidden="true"></i>Book Now
          </a>
        </div>
      </article>
    </div>
  `;
}

function renderPagination(totalPages) {
  if (totalPages <= 1) {
    paginationNav.classList.add("d-none");
    return;
  }

  paginationNav.classList.remove("d-none");
  let html = `<li class="page-item ${currentPage === 1 ? "disabled" : ""}">
    <button type="button" class="page-link" data-page="${currentPage - 1}">Prev</button>
  </li>`;

  for (let p = 1; p <= totalPages; p++) {
    html += `<li class="page-item ${p === currentPage ? "active" : ""}">
      <button type="button" class="page-link" data-page="${p}">${p}</button>
    </li>`;
  }

  html += `<li class="page-item ${currentPage === totalPages ? "disabled" : ""}">
    <button type="button" class="page-link" data-page="${currentPage + 1}">Next</button>
  </li>`;

  paginationList.innerHTML = html;
}

function render() {
  const totalPages = Math.max(1, Math.ceil(filteredNurses.length / PAGE_SIZE));
  if (currentPage > totalPages) currentPage = totalPages;

  if (filteredNurses.length === 0) {
    nursesGrid.innerHTML = "";
    emptyState.classList.remove("d-none");
    paginationNav.classList.add("d-none");
    return;
  }

  emptyState.classList.add("d-none");
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filteredNurses.slice(start, start + PAGE_SIZE);
  nursesGrid.innerHTML = pageItems.map(nurseCardHTML).join("");
  renderPagination(totalPages);
}

function applyFilters() {
  const q = searchInput.value.trim().toLowerCase();
  const gender = genderFilter.value;
  const service = serviceFilter.value;

  filteredNurses = allNurses.filter((n) => {
    if (gender !== "all" && n.gender !== gender) return false;
    if (service !== "all" && n.specialty !== service && !n.services.includes(service)) return false;
    if (q) {
      const text = `${n.name} ${n.specialty} ${n.city} ${n.phone}`.toLowerCase();
      if (!text.includes(q)) return false;
    }
    return true;
  });

  currentPage = 1;
  render();
}

// Events
searchInput.addEventListener("input", applyFilters);
genderFilter.addEventListener("change", applyFilters);
serviceFilter.addEventListener("change", applyFilters);

emptyResetBtn.addEventListener("click", () => {
  searchInput.value = "";
  genderFilter.value = "all";
  serviceFilter.value = "all";
  applyFilters();
});

paginationList.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-page]");
  if (!btn || btn.parentElement.classList.contains("disabled")) return;
  currentPage = Number(btn.dataset.page);
  render();
  directorySection.scrollIntoView({ behavior: "smooth", block: "start" });
});

// Load nurses from JSON
fetch("../data/nurses.json")
  .then((res) => {
    if (!res.ok) throw new Error("Could not load nurses data.");
    return res.json();
  })
  .then((data) => {
    allNurses = data;

    // Optional URL filter (?service=...&gender=...)
    const params = new URLSearchParams(window.location.search);
    if (params.get("service")) serviceFilter.value = params.get("service");
    if (params.get("gender")) genderFilter.value = params.get("gender");

    applyFilters();
  })
  .catch((err) => {
    nursesGrid.innerHTML = "";
    statusAlert.textContent = err.message;
    statusAlert.classList.remove("d-none");
  });
