// Re3aya — Simple Nurse Booking Script
const STORAGE_KEY = "re3aya_bookings";
let nurses = [];
let selectedNurse = null;
let selectedTime = "";

const bookingAlert = document.getElementById("bookingAlert");
const confirmationSection = document.getElementById("confirmationSection");
const confirmationRef = document.getElementById("confirmationRef");
const confirmationDetails = document.getElementById("confirmationDetails");
const bookAnotherBtn = document.getElementById("bookAnotherBtn");
const nurseSelect = document.getElementById("nurseSelect");
const nurseSummaryCard = document.getElementById("nurseSummaryCard");
const bookingForm = document.getElementById("bookingForm");
const serviceSelect = document.getElementById("serviceSelect");
const bookingDate = document.getElementById("bookingDate");
const timeSlotsContainer = document.getElementById("timeSlotsContainer");
const selectedTimeInput = document.getElementById("selectedTimeInput");
const selectedTimeError = document.getElementById("selectedTimeError");
const summarySelectionText = document.getElementById("summarySelectionText");
const summaryPriceText = document.getElementById("summaryPriceText");
const confirmBookingBtn = document.getElementById("confirmBookingBtn");

function getBookings() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function getBookedTimes(nurseId, date) {
  return getBookings()
    .filter((b) => Number(b.nurseId) === Number(nurseId) && b.date === date)
    .map((b) => b.time);
}

function updateSummary() {
  if (!selectedNurse) return;
  const service = serviceSelect.value || selectedNurse.specialty;
  const date = bookingDate.value || "Pick a date";
  const time = selectedTime || "Pick a time";
  summarySelectionText.textContent = `${selectedNurse.name} · ${service} · ${date} · ${time}`;
  summaryPriceText.textContent = `${selectedNurse.pricePerVisit} EGP`;
}

function renderNurseSummary() {
  const n = selectedNurse;
  const daysHTML = n.availableDays.map((d) => `<span class="day-chip">${d}</span>`).join("");

  nurseSummaryCard.innerHTML = `
    <div class="d-flex align-items-center gap-3 mb-3">
      <img src="${n.photo}" alt="${n.name}" class="nurse-avatar-lg">
      <div class="min-w-0">
        <h3 class="h5 fw-bold mb-1">${n.name}</h3>
        <span class="specialty-pill mb-1">${n.specialty}</span>
        <div class="small text-secondary">${n.gender} · ${n.age} yrs · ${n.experienceYears} yrs exp</div>
      </div>
    </div>
    <p class="small text-secondary mb-3">${n.bio}</p>
    <div class="small mb-2"><i class="bi bi-geo-alt-fill text-teal me-1"></i>${n.city}</div>
    <div class="small mb-3"><i class="bi bi-telephone-fill text-teal me-1"></i>${n.phone}</div>
    <div class="d-flex flex-wrap gap-1 mb-3">${daysHTML}</div>
    <div class="pt-2 border-top d-flex justify-content-between align-items-center">
      <span class="small text-secondary">Visit Fee</span>
      <span class="fw-bold text-teal">${n.pricePerVisit} EGP</span>
    </div>
  `;
}

function renderTimeSlots() {
  if (!selectedNurse) return;
  const booked = getBookedTimes(selectedNurse.id, bookingDate.value);
  if (booked.includes(selectedTime)) {
    selectedTime = "";
    selectedTimeInput.value = "";
  }

  timeSlotsContainer.innerHTML = selectedNurse.timeSlots
    .map((slot) => {
      const isBooked = booked.includes(slot);
      const isActive = selectedTime === slot;
      return `
        <button type="button" class="slot-btn ${isActive ? "active" : ""}" data-slot="${slot}" ${isBooked ? "disabled" : ""}>
          <span>${slot}</span>
          <span class="slot-subtext">${isBooked ? "Booked" : "Available"}</span>
        </button>
      `;
    })
    .join("");

  updateSummary();
}

function selectNurse(nurse) {
  selectedNurse = nurse;
  selectedTime = "";
  selectedTimeInput.value = "";
  selectedTimeError.classList.add("d-none");

  serviceSelect.innerHTML = nurse.services
    .map((s) => `<option value="${s}">${s}</option>`)
    .join("");

  renderNurseSummary();
  renderTimeSlots();
}

// Events
nurseSelect.addEventListener("change", () => {
  const found = nurses.find((n) => Number(n.id) === Number(nurseSelect.value));
  if (found) selectNurse(found);
});

serviceSelect.addEventListener("change", updateSummary);
bookingDate.addEventListener("change", renderTimeSlots);

timeSlotsContainer.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-slot]");
  if (!btn || btn.disabled) return;
  selectedTime = btn.dataset.slot;
  selectedTimeInput.value = selectedTime;
  selectedTimeError.classList.add("d-none");
  renderTimeSlots();
});

bookAnotherBtn.addEventListener("click", () => {
  confirmationSection.classList.add("d-none");
  bookingForm.classList.remove("was-validated");
  selectedTime = "";
  selectedTimeInput.value = "";
  renderTimeSlots();
});

bookingForm.addEventListener("submit", (e) => {
  e.preventDefault();
  bookingForm.classList.add("was-validated");

  if (!selectedTime) {
    selectedTimeError.classList.remove("d-none");
    return;
  }
  if (!bookingForm.checkValidity()) return;

  const ref = "RE3-" + Math.random().toString(36).substring(2, 8).toUpperCase();
  const newBooking = {
    ref,
    nurseId: selectedNurse.id,
    nurseName: selectedNurse.name,
    nursePhoto: selectedNurse.photo,
    service: serviceSelect.value,
    date: bookingDate.value,
    time: selectedTime,
    price: selectedNurse.pricePerVisit,
    pricePerVisit: selectedNurse.pricePerVisit,
    status: "upcoming",
    patientName: document.getElementById("patientName").value.trim(),
    patientPhone: document.getElementById("patientPhone").value.trim(),
    patientAddress: document.getElementById("patientAddress").value.trim(),
    notes: document.getElementById("bookingNotes").value.trim(),
    createdAt: new Date().toISOString()
  };

  const bookings = getBookings();
  bookings.push(newBooking);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));

  confirmationRef.textContent = ref;
  confirmationDetails.innerHTML = `
    <div class="col-12 col-sm-6"><strong>Nurse:</strong> ${newBooking.nurseName}</div>
    <div class="col-12 col-sm-6"><strong>Service:</strong> ${newBooking.service}</div>
    <div class="col-12 col-sm-6"><strong>Date &amp; Time:</strong> ${newBooking.date} at ${newBooking.time}</div>
    <div class="col-12 col-sm-6"><strong>Visit Fee:</strong> ${newBooking.price} EGP</div>
  `;
  confirmationSection.classList.remove("d-none");
  confirmationSection.scrollIntoView({ behavior: "smooth" });

  selectedTime = "";
  selectedTimeInput.value = "";
  bookingForm.classList.remove("was-validated");
  renderTimeSlots();
});

// Init
const today = new Date().toISOString().slice(0, 10);
bookingDate.min = today;
bookingDate.value = today;

fetch("../data/nurses.json")
  .then((res) => {
    if (!res.ok) throw new Error("Could not load nurses data.");
    return res.json();
  })
  .then((data) => {
    nurses = data;
    nurseSelect.innerHTML = nurses
      .map((n) => `<option value="${n.id}">${n.name} — ${n.specialty}</option>`)
      .join("");

    const requestedId = Number(new URLSearchParams(window.location.search).get("id"));
    const chosen = nurses.find((n) => n.id === requestedId) || nurses.find((n) => n.available) || nurses[0];
    nurseSelect.value = chosen.id;
    selectNurse(chosen);
  })
  .catch((err) => {
    bookingAlert.className = "alert alert-danger mb-4";
    bookingAlert.textContent = err.message;
    confirmBookingBtn.disabled = true;
  });
