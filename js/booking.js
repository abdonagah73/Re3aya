(function () {
  'use strict';

  var DATA_URL = '../data/nurses.json';
  var STORAGE_KEY = 're3aya_bookings';

  var state = {
    nurses: [],
    selectedNurse: null,
    selectedTime: ''
  };

  var elements = {
    bookingAlert: document.getElementById('bookingAlert'),
    confirmationSection: document.getElementById('confirmationSection'),
    confirmationRef: document.getElementById('confirmationRef'),
    confirmationDetails: document.getElementById('confirmationDetails'),
    bookAnotherBtn: document.getElementById('bookAnotherBtn'),
    nurseSelect: document.getElementById('nurseSelect'),
    nurseSummaryCard: document.getElementById('nurseSummaryCard'),
    bookingForm: document.getElementById('bookingForm'),
    serviceSelect: document.getElementById('serviceSelect'),
    bookingDate: document.getElementById('bookingDate'),
    bookingDateError: document.getElementById('bookingDateError'),
    timeSlotsContainer: document.getElementById('timeSlotsContainer'),
    selectedTimeInput: document.getElementById('selectedTimeInput'),
    selectedTimeError: document.getElementById('selectedTimeError'),
    patientName: document.getElementById('patientName'),
    patientPhone: document.getElementById('patientPhone'),
    patientAddress: document.getElementById('patientAddress'),
    bookingNotes: document.getElementById('bookingNotes'),
    summarySelectionText: document.getElementById('summarySelectionText'),
    summaryPriceText: document.getElementById('summaryPriceText'),
    confirmBookingBtn: document.getElementById('confirmBookingBtn'),
    bookingsCountBadge: document.getElementById('bookingsCountBadge'),
    myBookingsEmpty: document.getElementById('myBookingsEmpty'),
    myBookingsList: document.getElementById('myBookingsList')
  };

  function getLocalTodayIso() {
    var now = new Date();
    var year = now.getFullYear();
    var month = String(now.getMonth() + 1).padStart(2, '0');
    var day = String(now.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  function getInitials(name) {
    var parts = String(name || 'RN').trim().split(/\s+/);
    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function buildAvatarFallbackUrl(name) {
    var initials = getInitials(name);
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">' +
      '<rect width="160" height="160" fill="#247C86"/>' +
      '<text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" ' +
      'font-family="Rubik, Arial, sans-serif" font-size="56" font-weight="700" fill="#FFFFFF">' +
      initials +
      '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function createIcon(className) {
    var icon = document.createElement('i');
    icon.className = className;
    icon.setAttribute('aria-hidden', 'true');
    return icon;
  }

  function showAlert(type, titleText, detailText, extraTip) {
    elements.bookingAlert.className = 'alert alert-' + type + ' mb-4';
    elements.bookingAlert.textContent = '';

    var strong = document.createElement('strong');
    strong.textContent = titleText;
    elements.bookingAlert.appendChild(strong);

    if (detailText) {
      elements.bookingAlert.appendChild(document.createTextNode(' ' + detailText));
    }

    if (extraTip) {
      var tipDiv = document.createElement('div');
      tipDiv.className = 'mt-2 small';
      tipDiv.textContent = extraTip;
      elements.bookingAlert.appendChild(tipDiv);
    }
  }

  function hideAlert() {
    elements.bookingAlert.className = 'alert d-none mb-4';
    elements.bookingAlert.textContent = '';
  }

  function loadBookings() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveBookings(bookings) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    } catch (e) {
      showAlert('warning', 'Storage Notice:', 'Could not persist booking in localStorage.');
    }
  }

  function getBookedSlotsFor(nurseId, dateStr) {
    var bookings = loadBookings();
    var booked = {};
    bookings.forEach(function (item) {
      if (Number(item.nurseId) === Number(nurseId) && item.date === dateStr) {
        booked[item.time] = true;
      }
    });
    return booked;
  }

  function generateReferenceCode() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var code = '';
    for (var i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return 'RE3-' + code;
  }

  function populateNurseSelect(selectedId) {
    elements.nurseSelect.innerHTML = '';

    state.nurses.forEach(function (nurse) {
      var opt = document.createElement('option');
      opt.value = String(nurse.id);
      opt.textContent =
        nurse.name +
        ' — ' +
        nurse.specialty +
        ' (' +
        nurse.experienceYears +
        ' yrs' +
        (nurse.available ? '' : ' • Busy') +
        ')';
      if (Number(nurse.id) === Number(selectedId)) {
        opt.selected = true;
      }
      elements.nurseSelect.appendChild(opt);
    });
  }

  function renderNurseSummary(nurse) {
    var container = elements.nurseSummaryCard;
    container.innerHTML = '';

    // Header
    var topRow = document.createElement('div');
    topRow.className = 'd-flex align-items-center gap-3 mb-3';

    var img = document.createElement('img');
    img.className = 'nurse-avatar-lg';
    img.src = nurse.photo;
    img.alt = nurse.name + ' portrait';
    img.addEventListener('error', function () {
      if (!img.dataset.fallbackApplied) {
        img.dataset.fallbackApplied = '1';
        img.src = buildAvatarFallbackUrl(nurse.name);
      }
    });

    var info = document.createElement('div');
    info.className = 'min-w-0';

    var nameEl = document.createElement('h2');
    nameEl.className = 'h5 fw-bold mb-1';
    nameEl.textContent = nurse.name;

    var badges = document.createElement('div');
    badges.className = 'd-flex flex-wrap gap-2 mb-1';

    var statusBadge = document.createElement('span');
    statusBadge.className = 'status-badge ' + (nurse.available ? 'status-available' : 'status-busy');
    statusBadge.appendChild(createIcon(nurse.available ? 'bi bi-check-circle-fill' : 'bi bi-clock-fill'));
    statusBadge.appendChild(document.createTextNode(nurse.available ? 'Available' : 'Currently Busy'));

    var genderBadge = document.createElement('span');
    genderBadge.className = 'gender-badge ' + (nurse.gender === 'Male' ? 'gender-male' : 'gender-female');
    genderBadge.appendChild(createIcon(nurse.gender === 'Male' ? 'bi bi-gender-male' : 'bi bi-gender-female'));
    genderBadge.appendChild(document.createTextNode(nurse.gender));

    badges.appendChild(statusBadge);
    badges.appendChild(genderBadge);

    var ratingEl = document.createElement('div');
    ratingEl.className = 'nurse-rating';
    ratingEl.appendChild(createIcon('bi bi-star-fill text-warning me-1'));
    ratingEl.appendChild(document.createTextNode(nurse.rating.toFixed(1) + ' (' + nurse.reviewsCount + ' reviews)'));

    info.appendChild(nameEl);
    info.appendChild(badges);
    info.appendChild(ratingEl);

    topRow.appendChild(img);
    topRow.appendChild(info);

    // Quick Facts
    var facts = document.createElement('ul');
    facts.className = 'list-unstyled small text-secondary d-flex flex-column gap-2 mb-3';

    function addFact(iconClass, label, valueText) {
      var li = document.createElement('li');
      li.className = 'd-flex align-items-center gap-2';
      li.appendChild(createIcon(iconClass + ' text-teal'));
      var strong = document.createElement('strong');
      strong.className = 'text-dark';
      strong.textContent = label + ':';
      li.appendChild(strong);
      li.appendChild(document.createTextNode(' ' + valueText));
      facts.appendChild(li);
    }

    addFact('bi bi-heart-pulse-fill', 'Specialty', nurse.specialty);
    addFact('bi bi-briefcase-fill', 'Experience', nurse.experienceYears + ' years');
    addFact('bi bi-person-fill', 'Age', nurse.age + ' years');
    addFact('bi bi-geo-alt-fill', 'City', nurse.city);

    var phoneLi = document.createElement('li');
    phoneLi.className = 'd-flex align-items-center gap-2';
    phoneLi.appendChild(createIcon('bi bi-telephone-fill text-teal'));
    var phoneStrong = document.createElement('strong');
    phoneStrong.className = 'text-dark';
    phoneStrong.textContent = 'Phone:';
    phoneLi.appendChild(phoneStrong);
    var phoneA = document.createElement('a');
    phoneA.className = 'nurse-phone-link ms-1';
    phoneA.href = 'tel:' + nurse.phone.replace(/\s+/g, '');
    phoneA.textContent = nurse.phone;
    phoneLi.appendChild(phoneA);
    facts.appendChild(phoneLi);

    // Bio
    var bio = document.createElement('p');
    bio.className = 'small text-secondary mb-3';
    bio.textContent = nurse.bio;

    // Available Days
    var daysTitle = document.createElement('div');
    daysTitle.className = 'small fw-semibold text-dark mb-2';
    daysTitle.textContent = 'Weekly Schedule';

    var daysWrap = document.createElement('div');
    daysWrap.className = 'd-flex flex-wrap gap-1 mb-3';
    (nurse.availableDays || []).forEach(function (day) {
      var chip = document.createElement('span');
      chip.className = 'day-chip';
      chip.textContent = day;
      daysWrap.appendChild(chip);
    });

    // Price box
    var priceBox = document.createElement('div');
    priceBox.className = 'pt-3 border-top d-flex justify-content-between align-items-center';
    var priceLabel = document.createElement('span');
    priceLabel.className = 'small text-secondary fw-medium';
    priceLabel.textContent = 'Home Visit Fee';
    var priceVal = document.createElement('span');
    priceVal.className = 'h5 fw-bold text-teal mb-0';
    priceVal.textContent = nurse.pricePerVisit + ' EGP';
    priceBox.appendChild(priceLabel);
    priceBox.appendChild(priceVal);

    container.appendChild(topRow);
    container.appendChild(facts);
    container.appendChild(bio);
    container.appendChild(daysTitle);
    container.appendChild(daysWrap);
    container.appendChild(priceBox);
  }

  function populateServices(nurse) {
    elements.serviceSelect.innerHTML = '';
    var list = Array.isArray(nurse.services) && nurse.services.length > 0 ? nurse.services : [nurse.specialty];

    list.forEach(function (serviceName, idx) {
      var opt = document.createElement('option');
      opt.value = serviceName;
      opt.textContent = serviceName;
      if (idx === 0) {
        opt.selected = true;
      }
      elements.serviceSelect.appendChild(opt);
    });
  }

  function updateSummaryStrip() {
    var nurse = state.selectedNurse;
    if (!nurse) {
      elements.summarySelectionText.textContent = 'Select a nurse to continue';
      elements.summaryPriceText.textContent = '-- EGP';
      return;
    }

    var dateVal = elements.bookingDate.value || '--';
    var timeVal = state.selectedTime || 'No time selected';
    elements.summarySelectionText.textContent =
      nurse.name + ' • ' + (elements.serviceSelect.value || nurse.specialty) + ' • ' + dateVal + ' (' + timeVal + ')';
    elements.summaryPriceText.textContent = nurse.pricePerVisit + ' EGP';
  }

  function renderTimeSlots() {
    var nurse = state.selectedNurse;
    var dateStr = elements.bookingDate.value;
    elements.timeSlotsContainer.innerHTML = '';

    if (!nurse) {
      return;
    }

    var bookedSlots = getBookedSlotsFor(nurse.id, dateStr);
    var slots = Array.isArray(nurse.timeSlots) ? nurse.timeSlots : [];

    // Clear selectedTime if it became booked or unavailable
    if (state.selectedTime && (bookedSlots[state.selectedTime] || slots.indexOf(state.selectedTime) === -1 || !nurse.available)) {
      state.selectedTime = '';
      elements.selectedTimeInput.value = '';
    }

    slots.forEach(function (slot) {
      var isBooked = Boolean(bookedSlots[slot]);
      var isDisabled = isBooked || !nurse.available;
      var isActive = !isDisabled && state.selectedTime === slot;

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot-btn' + (isActive ? ' active' : '');
      btn.disabled = isDisabled;
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');

      var timeSpan = document.createElement('span');
      timeSpan.textContent = slot;
      btn.appendChild(timeSpan);

      if (isBooked) {
        var bookedSub = document.createElement('span');
        bookedSub.className = 'slot-subtext';
        bookedSub.textContent = '(Booked)';
        btn.appendChild(bookedSub);
      } else if (!nurse.available) {
        var unavailSub = document.createElement('span');
        unavailSub.className = 'slot-subtext';
        unavailSub.textContent = '(Unavailable)';
        btn.appendChild(unavailSub);
      }

      if (!isDisabled) {
        btn.addEventListener('click', function () {
          state.selectedTime = slot;
          elements.selectedTimeInput.value = slot;
          elements.selectedTimeError.classList.add('d-none');
          renderTimeSlots();
          updateSummaryStrip();
        });
      }

      elements.timeSlotsContainer.appendChild(btn);
    });

    updateSummaryStrip();
  }

  function selectNurse(nurse, updateUrl) {
    state.selectedNurse = nurse;
    state.selectedTime = '';
    elements.selectedTimeInput.value = '';
    elements.selectedTimeError.classList.add('d-none');

    if (updateUrl) {
      var url = new URL(window.location.href);
      url.searchParams.set('id', String(nurse.id));
      window.history.replaceState({}, '', url.toString());
    }

    renderNurseSummary(nurse);
    populateServices(nurse);

    if (!nurse.available) {
      elements.confirmBookingBtn.disabled = true;
      showAlert(
        'warning',
        nurse.name + ' is currently busy.',
        'Please switch to another available nurse from the dropdown on the left to schedule a visit.'
      );
    } else {
      elements.confirmBookingBtn.disabled = false;
      if (elements.bookingAlert.classList.contains('alert-warning')) {
        hideAlert();
      }
    }

    renderTimeSlots();
  }

  function renderMyBookings() {
    var bookings = loadBookings();
    elements.bookingsCountBadge.textContent = String(bookings.length);
    elements.myBookingsList.innerHTML = '';

    if (bookings.length === 0) {
      elements.myBookingsEmpty.classList.remove('d-none');
      return;
    }

    elements.myBookingsEmpty.classList.add('d-none');

    // Show newest bookings first
    var sorted = bookings.slice().reverse();
    sorted.forEach(function (booking) {
      var card = document.createElement('div');
      card.className = 'my-booking-item d-flex flex-wrap justify-content-between align-items-center gap-3';

      var left = document.createElement('div');
      left.className = 'd-flex align-items-center gap-3';

      var img = document.createElement('img');
      img.className = 'nurse-avatar-sm';
      img.src = booking.nursePhoto || buildAvatarFallbackUrl(booking.nurseName);
      img.alt = booking.nurseName + ' portrait';
      img.addEventListener('error', function () {
        if (!img.dataset.fallbackApplied) {
          img.dataset.fallbackApplied = '1';
          img.src = buildAvatarFallbackUrl(booking.nurseName);
        }
      });

      var details = document.createElement('div');
      var top = document.createElement('div');
      top.className = 'd-flex flex-wrap align-items-center gap-2 mb-1';

      var nurseTitle = document.createElement('strong');
      nurseTitle.textContent = booking.nurseName;

      var refBadge = document.createElement('span');
      refBadge.className = 'badge text-bg-light border font-monospace text-dark';
      refBadge.textContent = booking.ref;

      top.appendChild(nurseTitle);
      top.appendChild(refBadge);

      var meta1 = document.createElement('div');
      meta1.className = 'small text-secondary';
      meta1.textContent = booking.service + ' • ' + booking.date + ' at ' + booking.time + ' • ' + booking.pricePerVisit + ' EGP';

      var meta2 = document.createElement('div');
      meta2.className = 'small text-secondary';
      meta2.textContent = 'Patient: ' + booking.patientName + ' (' + booking.patientPhone + ') — ' + booking.patientAddress;

      details.appendChild(top);
      details.appendChild(meta1);
      details.appendChild(meta2);

      left.appendChild(img);
      left.appendChild(details);

      var cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn btn-outline-danger btn-sm';
      cancelBtn.appendChild(createIcon('bi bi-trash me-1'));
      cancelBtn.appendChild(document.createTextNode('Cancel Booking'));
      cancelBtn.addEventListener('click', function () {
        var remaining = loadBookings().filter(function (item) {
          return item.ref !== booking.ref;
        });
        saveBookings(remaining);
        renderMyBookings();
        renderTimeSlots();
      });

      card.appendChild(left);
      card.appendChild(cancelBtn);
      elements.myBookingsList.appendChild(card);
    });
  }

  function showConfirmation(booking) {
    elements.confirmationRef.textContent = booking.ref;
    elements.confirmationDetails.innerHTML = '';

    var fields = [
      ['Nurse', booking.nurseName],
      ['Service', booking.service],
      ['Visit Date', booking.date],
      ['Time Slot', booking.time],
      ['Patient Name', booking.patientName],
      ['Phone', booking.patientPhone],
      ['Address', booking.patientAddress],
      ['Visit Fee', booking.pricePerVisit + ' EGP']
    ];

    fields.forEach(function (pair) {
      var col = document.createElement('div');
      col.className = 'col-12 col-sm-6 col-md-3';
      var label = document.createElement('div');
      label.className = 'text-secondary';
      label.textContent = pair[0];
      var val = document.createElement('div');
      val.className = 'fw-semibold text-dark';
      val.textContent = pair[1];
      col.appendChild(label);
      col.appendChild(val);
      elements.confirmationDetails.appendChild(col);
    });

    elements.confirmationSection.classList.remove('d-none');
    var prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    elements.confirmationSection.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start'
    });
    elements.confirmationSection.focus();
  }

  function validateForm() {
    var valid = true;
    var nurse = state.selectedNurse;

    if (!nurse || !nurse.available) {
      showAlert('warning', 'Nurse Unavailable:', 'Please choose an available nurse before confirming.');
      return false;
    }

    var today = getLocalTodayIso();
    var dateVal = elements.bookingDate.value;
    if (!dateVal || dateVal < today) {
      elements.bookingDate.setCustomValidity('Date must be today or later.');
      valid = false;
    } else {
      elements.bookingDate.setCustomValidity('');
    }

    var nameVal = elements.patientName.value.trim();
    if (nameVal.length < 2) {
      elements.patientName.setCustomValidity('Name too short.');
      valid = false;
    } else {
      elements.patientName.setCustomValidity('');
    }

    var phoneDigits = elements.patientPhone.value.replace(/\D/g, '');
    if (phoneDigits.length < 8) {
      elements.patientPhone.setCustomValidity('Invalid phone.');
      valid = false;
    } else {
      elements.patientPhone.setCustomValidity('');
    }

    var addrVal = elements.patientAddress.value.trim();
    if (addrVal.length < 5) {
      elements.patientAddress.setCustomValidity('Address too short.');
      valid = false;
    } else {
      elements.patientAddress.setCustomValidity('');
    }

    var bookedSlots = getBookedSlotsFor(nurse.id, dateVal);
    if (!state.selectedTime || bookedSlots[state.selectedTime]) {
      elements.selectedTimeError.classList.remove('d-none');
      valid = false;
    } else {
      elements.selectedTimeError.classList.add('d-none');
    }

    elements.bookingForm.classList.add('was-validated');
    if (!elements.bookingForm.checkValidity()) {
      valid = false;
    }

    return valid;
  }

  function bindEvents() {
    elements.nurseSelect.addEventListener('change', function () {
      var id = Number(elements.nurseSelect.value);
      var match = state.nurses.find(function (n) {
        return Number(n.id) === id;
      });
      if (match) {
        selectNurse(match, true);
      }
    });

    elements.serviceSelect.addEventListener('change', updateSummaryStrip);

    elements.bookingDate.addEventListener('change', function () {
      elements.bookingDate.setCustomValidity('');
      renderTimeSlots();
    });

    elements.bookAnotherBtn.addEventListener('click', function () {
      elements.confirmationSection.classList.add('d-none');
      elements.bookingForm.classList.remove('was-validated');
      state.selectedTime = '';
      elements.selectedTimeInput.value = '';
      elements.bookingNotes.value = '';
      renderTimeSlots();
    });

    elements.bookingForm.addEventListener('submit', function (event) {
      event.preventDefault();

      if (!validateForm()) {
        return;
      }

      var nurse = state.selectedNurse;
      var newBooking = {
        ref: generateReferenceCode(),
        nurseId: nurse.id,
        nurseName: nurse.name,
        nursePhoto: nurse.photo,
        service: elements.serviceSelect.value,
        date: elements.bookingDate.value,
        time: state.selectedTime,
        price: nurse.pricePerVisit,
        pricePerVisit: nurse.pricePerVisit,
        status: 'upcoming',
        patientName: elements.patientName.value.trim(),
        patientPhone: elements.patientPhone.value.trim(),
        patientAddress: elements.patientAddress.value.trim(),
        notes: elements.bookingNotes.value.trim(),
        createdAt: new Date().toISOString()
      };

      var existing = loadBookings();
      existing.push(newBooking);
      saveBookings(existing);

      state.selectedTime = '';
      elements.selectedTimeInput.value = '';
      elements.bookingForm.classList.remove('was-validated');

      renderMyBookings();
      renderTimeSlots();
      showConfirmation(newBooking);
    });
  }

  function init() {
    var today = getLocalTodayIso();
    elements.bookingDate.min = today;
    elements.bookingDate.value = today;

    bindEvents();
    renderMyBookings();

    fetch(DATA_URL)
      .then(function (response) {
        if (!response.ok) {
          throw new Error('HTTP ' + response.status + ' while loading ' + DATA_URL);
        }
        return response.json();
      })
      .then(function (data) {
        if (!Array.isArray(data) || data.length === 0) {
          throw new Error('No nurses found in nurses.json.');
        }

        state.nurses = data;

        var params = new URLSearchParams(window.location.search);
        var requestedId = Number(params.get('id'));
        var chosen = null;

        if (requestedId) {
          chosen = data.find(function (n) {
            return Number(n.id) === requestedId;
          });
        }

        if (!chosen) {
          chosen =
            data.find(function (n) {
              return Boolean(n.available);
            }) || data[0];
          showAlert(
            'info',
            'Recommended Nurse Selected:',
            'Select any nurse from the dropdown on the left or continue with ' + chosen.name + '.'
          );
        }

        populateNurseSelect(chosen.id);
        selectNurse(chosen, false);
      })
      .catch(function (err) {
        var extraTip =
          window.location.protocol === 'file:'
            ? 'Tip: Browsers block fetch() over file:// URLs. Run a local server (e.g., python -m http.server 8000) and open http://localhost:8000/pages/booking.html.'
            : null;
        showAlert(
          'danger',
          'Could not load nurses data:',
          err && err.message ? err.message : 'Unknown error.',
          extraTip
        );
        elements.confirmBookingBtn.disabled = true;
      });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
