(function () {
  'use strict';

  var DATA_URL = '../data/nurses.json';
  var PAGE_SIZE = 12;

  var state = {
    nurses: [],
    filtered: [],
    currentPage: 1,
    search: '',
    gender: 'all',
    service: 'all',
    availableOnly: false,
    sort: 'recommended'
  };

  var elements = {
    totalNursesCount: document.getElementById('totalNursesCount'),
    availableNursesCount: document.getElementById('availableNursesCount'),
    searchInput: document.getElementById('searchInput'),
    genderFilter: document.getElementById('genderFilter'),
    serviceFilter: document.getElementById('serviceFilter'),
    sortSelect: document.getElementById('sortSelect'),
    availableOnlyCheck: document.getElementById('availableOnlyCheck'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    emptyResetBtn: document.getElementById('emptyResetBtn'),
    resultsSummary: document.getElementById('resultsSummary'),
    statusAlert: document.getElementById('statusAlert'),
    nursesGrid: document.getElementById('nursesGrid'),
    emptyState: document.getElementById('emptyState'),
    paginationNav: document.getElementById('paginationNav'),
    paginationList: document.getElementById('paginationList'),
    directorySection: document.getElementById('directorySection')
  };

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

  function showLoadError(message) {
    elements.nursesGrid.innerHTML = '';
    elements.paginationNav.classList.add('d-none');
    elements.resultsSummary.textContent = 'Unable to load nurse data.';
    elements.statusAlert.classList.remove('d-none');
    elements.statusAlert.textContent = '';

    var title = document.createElement('strong');
    title.textContent = 'Could not load nurses directory: ';
    elements.statusAlert.appendChild(title);

    var detail = document.createElement('span');
    detail.textContent = message;
    elements.statusAlert.appendChild(detail);

    if (window.location.protocol === 'file:') {
      var tip = document.createElement('div');
      tip.className = 'mt-2 small';
      tip.textContent =
        'Tip: Browsers block fetch() over file:// URLs. Start a local server in the project root (for example: python -m http.server 8000 or VS Code Live Server) and open http://localhost:8000/pages/nurses.html.';
      elements.statusAlert.appendChild(tip);
    }
  }

  function applyQueryParams() {
    var params = new URLSearchParams(window.location.search);
    var service = params.get('service');
    var gender = params.get('gender');
    var query = params.get('q');

    if (service) {
      var hasOption = Array.prototype.some.call(elements.serviceFilter.options, function (opt) {
        return opt.value === service;
      });
      if (hasOption) {
        state.service = service;
        elements.serviceFilter.value = service;
      }
    }

    if (gender === 'Male' || gender === 'Female') {
      state.gender = gender;
      elements.genderFilter.value = gender;
    }

    if (query) {
      state.search = query.trim();
      elements.searchInput.value = state.search;
    }
  }

  function sortNurses(list) {
    var sorted = list.slice();
    sorted.sort(function (a, b) {
      if (state.sort === 'experience') {
        return b.experienceYears - a.experienceYears || b.rating - a.rating;
      }
      if (state.sort === 'rating') {
        return b.rating - a.rating || b.reviewsCount - a.reviewsCount;
      }
      if (state.sort === 'price-asc') {
        return a.pricePerVisit - b.pricePerVisit || b.experienceYears - a.experienceYears;
      }
      if (state.sort === 'age-asc') {
        return a.age - b.age || a.id - b.id;
      }
      // Recommended: available first, then rating & experience
      if (a.available !== b.available) {
        return a.available ? -1 : 1;
      }
      return b.rating - a.rating || b.experienceYears - a.experienceYears || a.id - b.id;
    });
    return sorted;
  }

  function applyFilters(resetPage) {
    if (resetPage) {
      state.currentPage = 1;
    }

    var q = state.search.toLowerCase();
    var filtered = state.nurses.filter(function (nurse) {
      if (state.gender !== 'all' && nurse.gender !== state.gender) {
        return false;
      }
      if (state.service !== 'all') {
        var offersService =
          nurse.specialty === state.service ||
          (Array.isArray(nurse.services) && nurse.services.indexOf(state.service) !== -1);
        if (!offersService) {
          return false;
        }
      }
      if (state.availableOnly && !nurse.available) {
        return false;
      }
      if (q) {
        var haystack = [
          nurse.name,
          nurse.specialty,
          nurse.bio,
          nurse.city,
          nurse.phone,
          nurse.gender,
          Array.isArray(nurse.services) ? nurse.services.join(' ') : ''
        ]
          .join(' ')
          .toLowerCase();
        if (haystack.indexOf(q) === -1) {
          return false;
        }
      }
      return true;
    });

    state.filtered = sortNurses(filtered);
    render();
  }

  function createNurseCard(nurse) {
    var col = document.createElement('div');
    col.className = 'col-12 col-md-6 col-xl-4';

    var card = document.createElement('article');
    card.className = 'nurse-card p-4';

    // Top row: Avatar + Name + Badges
    var header = document.createElement('div');
    header.className = 'd-flex align-items-start gap-3 mb-3';

    var img = document.createElement('img');
    img.className = 'nurse-avatar';
    img.src = nurse.photo;
    img.alt = nurse.name + ' portrait';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', function () {
      if (!img.dataset.fallbackApplied) {
        img.dataset.fallbackApplied = '1';
        img.src = buildAvatarFallbackUrl(nurse.name);
      }
    });

    var titleBlock = document.createElement('div');
    titleBlock.className = 'flex-grow-1 min-w-0';

    var topLine = document.createElement('div');
    topLine.className = 'd-flex justify-content-between align-items-start gap-2 mb-1';

    var nameEl = document.createElement('h2');
    nameEl.className = 'h5 fw-bold mb-0 text-truncate';
    nameEl.title = nurse.name;
    nameEl.textContent = nurse.name;

    var statusBadge = document.createElement('span');
    statusBadge.className = 'status-badge flex-shrink-0 ' + (nurse.available ? 'status-available' : 'status-busy');
    statusBadge.appendChild(createIcon(nurse.available ? 'bi bi-check-circle-fill' : 'bi bi-clock-fill'));
    statusBadge.appendChild(document.createTextNode(nurse.available ? 'Available' : 'Busy'));

    topLine.appendChild(nameEl);
    topLine.appendChild(statusBadge);

    var badgesRow = document.createElement('div');
    badgesRow.className = 'd-flex flex-wrap align-items-center gap-2 mt-1';

    var genderBadge = document.createElement('span');
    genderBadge.className = 'gender-badge ' + (nurse.gender === 'Male' ? 'gender-male' : 'gender-female');
    genderBadge.appendChild(createIcon(nurse.gender === 'Male' ? 'bi bi-gender-male' : 'bi bi-gender-female'));
    genderBadge.appendChild(document.createTextNode(nurse.gender));

    var ageBadge = document.createElement('span');
    ageBadge.className = 'small text-secondary fw-medium';
    ageBadge.textContent = nurse.age + ' yrs';

    var ratingSpan = document.createElement('span');
    ratingSpan.className = 'nurse-rating ms-auto';
    ratingSpan.appendChild(createIcon('bi bi-star-fill text-warning me-1'));
    ratingSpan.appendChild(document.createTextNode(nurse.rating.toFixed(1) + ' (' + nurse.reviewsCount + ')'));

    badgesRow.appendChild(genderBadge);
    badgesRow.appendChild(ageBadge);
    badgesRow.appendChild(ratingSpan);

    titleBlock.appendChild(topLine);
    titleBlock.appendChild(badgesRow);

    header.appendChild(img);
    header.appendChild(titleBlock);

    // Specialty & Meta row
    var metaRow = document.createElement('div');
    metaRow.className = 'nurse-meta-row mb-3';

    var specialtyPill = document.createElement('span');
    specialtyPill.className = 'specialty-pill';
    specialtyPill.textContent = nurse.specialty;

    var expSpan = document.createElement('span');
    expSpan.className = 'd-inline-flex align-items-center gap-1 fw-medium';
    expSpan.appendChild(createIcon('bi bi-briefcase-fill text-teal'));
    expSpan.appendChild(document.createTextNode(nurse.experienceYears + ' yrs exp'));

    var citySpan = document.createElement('span');
    citySpan.className = 'd-inline-flex align-items-center gap-1';
    citySpan.appendChild(createIcon('bi bi-geo-alt-fill text-teal'));
    citySpan.appendChild(document.createTextNode(nurse.city));

    metaRow.appendChild(specialtyPill);
    metaRow.appendChild(expSpan);
    metaRow.appendChild(citySpan);

    // Brief Bio
    var bio = document.createElement('p');
    bio.className = 'nurse-bio mb-3';
    bio.textContent = nurse.bio;

    // Contact & Price row
    var infoFooter = document.createElement('div');
    infoFooter.className = 'd-flex flex-wrap justify-content-between align-items-center gap-2 pt-3 mt-auto border-top mb-3';

    var phoneLink = document.createElement('a');
    phoneLink.className = 'nurse-phone-link d-inline-flex align-items-center gap-1';
    phoneLink.href = 'tel:' + nurse.phone.replace(/\s+/g, '');
    phoneLink.appendChild(createIcon('bi bi-telephone-fill'));
    phoneLink.appendChild(document.createTextNode(nurse.phone));

    var priceSpan = document.createElement('span');
    priceSpan.className = 'nurse-price';
    priceSpan.textContent = nurse.pricePerVisit + ' EGP';
    var perVisit = document.createElement('span');
    perVisit.className = 'small fw-normal text-secondary';
    perVisit.textContent = ' / visit';
    priceSpan.appendChild(perVisit);

    infoFooter.appendChild(phoneLink);
    infoFooter.appendChild(priceSpan);

    // Book Action
    var actionEl;
    if (nurse.available) {
      actionEl = document.createElement('a');
      actionEl.href = 'booking.html?id=' + encodeURIComponent(String(nurse.id));
      actionEl.className = 'btn btn-teal w-100 fw-medium';
      actionEl.appendChild(createIcon('bi bi-calendar-check me-2'));
      actionEl.appendChild(document.createTextNode('Book Now'));
    } else {
      actionEl = document.createElement('button');
      actionEl.type = 'button';
      actionEl.className = 'btn btn-outline-secondary w-100 fw-medium';
      actionEl.disabled = true;
      actionEl.setAttribute('aria-disabled', 'true');
      actionEl.textContent = 'Currently Unavailable';
    }

    card.appendChild(header);
    card.appendChild(metaRow);
    card.appendChild(bio);
    card.appendChild(infoFooter);
    card.appendChild(actionEl);

    col.appendChild(card);
    return col;
  }

  function renderPagination(totalPages) {
    elements.paginationList.innerHTML = '';
    if (totalPages <= 1) {
      elements.paginationNav.classList.add('d-none');
      return;
    }

    elements.paginationNav.classList.remove('d-none');

    function addPageItem(label, targetPage, disabled, active, ariaLabel) {
      var li = document.createElement('li');
      li.className = 'page-item' + (disabled ? ' disabled' : '') + (active ? ' active' : '');

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'page-link';
      btn.textContent = label;
      if (ariaLabel) {
        btn.setAttribute('aria-label', ariaLabel);
      }
      if (active) {
        btn.setAttribute('aria-current', 'page');
      }
      if (disabled) {
        btn.disabled = true;
      } else {
        btn.addEventListener('click', function () {
          state.currentPage = targetPage;
          render();
          var prefersReducedMotion =
            window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          elements.directorySection.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start'
          });
        });
      }

      li.appendChild(btn);
      elements.paginationList.appendChild(li);
    }

    addPageItem('Prev', state.currentPage - 1, state.currentPage === 1, false, 'Previous page');

    for (var p = 1; p <= totalPages; p++) {
      addPageItem(String(p), p, false, p === state.currentPage, 'Page ' + p);
    }

    addPageItem('Next', state.currentPage + 1, state.currentPage === totalPages, false, 'Next page');
  }

  function render() {
    var total = state.filtered.length;
    var totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (state.currentPage > totalPages) {
      state.currentPage = totalPages;
    }

    elements.nursesGrid.innerHTML = '';

    if (total === 0) {
      elements.emptyState.classList.remove('d-none');
      elements.paginationNav.classList.add('d-none');
      elements.resultsSummary.textContent = 'Showing 0 of ' + state.nurses.length + ' nurses';
      return;
    }

    elements.emptyState.classList.add('d-none');

    var startIdx = (state.currentPage - 1) * PAGE_SIZE;
    var endIdx = Math.min(startIdx + PAGE_SIZE, total);
    var pageItems = state.filtered.slice(startIdx, endIdx);

    var fragment = document.createDocumentFragment();
    pageItems.forEach(function (nurse) {
      fragment.appendChild(createNurseCard(nurse));
    });
    elements.nursesGrid.appendChild(fragment);

    elements.resultsSummary.textContent =
      'Showing ' + (startIdx + 1) + '–' + endIdx + ' of ' + total + ' nurses';

    renderPagination(totalPages);
  }

  function resetAllFilters() {
    state.search = '';
    state.gender = 'all';
    state.service = 'all';
    state.availableOnly = false;
    state.sort = 'recommended';

    elements.searchInput.value = '';
    elements.genderFilter.value = 'all';
    elements.serviceFilter.value = 'all';
    elements.availableOnlyCheck.checked = false;
    elements.sortSelect.value = 'recommended';

    applyFilters(true);
  }

  function bindEvents() {
    var debounceTimer = null;
    elements.searchInput.addEventListener('input', function () {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(function () {
        state.search = elements.searchInput.value.trim();
        applyFilters(true);
      }, 180);
    });

    elements.genderFilter.addEventListener('change', function () {
      state.gender = elements.genderFilter.value;
      applyFilters(true);
    });

    elements.serviceFilter.addEventListener('change', function () {
      state.service = elements.serviceFilter.value;
      applyFilters(true);
    });

    elements.sortSelect.addEventListener('change', function () {
      state.sort = elements.sortSelect.value;
      applyFilters(true);
    });

    elements.availableOnlyCheck.addEventListener('change', function () {
      state.availableOnly = elements.availableOnlyCheck.checked;
      applyFilters(true);
    });

    elements.resetFiltersBtn.addEventListener('click', resetAllFilters);
    elements.emptyResetBtn.addEventListener('click', resetAllFilters);
  }

  function init() {
    bindEvents();
    applyQueryParams();

    fetch(DATA_URL)
      .then(function (response) {
        if (!response.ok) {
          throw new Error('HTTP ' + response.status + ' while fetching ' + DATA_URL);
        }
        return response.json();
      })
      .then(function (data) {
        if (!Array.isArray(data)) {
          throw new Error('Expected nurses dataset to be a JSON array.');
        }
        state.nurses = data;
        var availableCount = data.filter(function (n) {
          return Boolean(n.available);
        }).length;

        elements.totalNursesCount.textContent = String(data.length);
        elements.availableNursesCount.textContent = String(availableCount);
        applyFilters(true);
      })
      .catch(function (err) {
        showLoadError(err && err.message ? err.message : 'Unknown error.');
      });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
