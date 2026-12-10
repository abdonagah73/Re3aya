// Re3aya Unified Authentication & Navbar State
(function () {
  'use strict';

  var USERS_KEY = 're3aya_users';
  var CURRENT_USER_KEY = 're3aya_currentUser';

  function isInPagesFolder() {
    return window.location.pathname.toLowerCase().indexOf('/pages/') !== -1;
  }

  function pageUrl(filename) {
    return isInPagesFolder() ? filename : 'pages/' + filename;
  }

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function getCurrentUser() {
    try {
      return (
        JSON.parse(localStorage.getItem(CURRENT_USER_KEY)) ||
        JSON.parse(sessionStorage.getItem(CURRENT_USER_KEY))
      );
    } catch (e) {
      return null;
    }
  }

  function setCurrentUser(user, remember) {
    if (remember) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      sessionStorage.removeItem(CURRENT_USER_KEY);
    } else {
      sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  }

  function logout() {
    localStorage.removeItem(CURRENT_USER_KEY);
    sessionStorage.removeItem(CURRENT_USER_KEY);
    window.location.href = isInPagesFolder() ? '../index.html' : 'index.html';
  }

  // Update Navbar Auth Buttons
  function initNavbarAuth() {
    var authContainer = document.getElementById('authLinks');
    if (!authContainer) return;

    var user = getCurrentUser();
    if (!user) return;

    var firstName = (user.fullname || 'User').split(' ')[0];
    authContainer.innerHTML =
      '<a href="' + pageUrl('profile.html') + '" class="btn btn-teal">Hi, ' + firstName + '</a>' +
      '<button type="button" id="logoutBtn" class="btn btn-outline-teal">Logout</button>';

    var logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', logout);
    }
  }

  // Handle Login Page Form
  function initLoginForm() {
    var loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    loginForm.addEventListener('submit', function (event) {
      event.preventDefault();

      var email = document.getElementById('email').value.trim().toLowerCase();
      var password = document.getElementById('password').value.trim();
      var remember = document.getElementById('remember') && document.getElementById('remember').checked;

      var users = getUsers();
      var matchedUser = users.find(function (u) {
        return u.email.toLowerCase() === email && u.password === password;
      });

      if (!matchedUser) {
        alert('Invalid email or password. Please try again or create a new account.');
        return;
      }

      setCurrentUser(matchedUser, remember);
      window.location.href = 'profile.html';
    });
  }

  // Handle Sign Up (Create Account) Form
  function initSignupForm() {
    var signupForm = document.getElementById('signupForm');
    if (!signupForm) return;

    var accountTypeSelect = document.getElementById('accountType');
    var urlParams = new URLSearchParams(window.location.search);
    var selectedType = urlParams.get('type');
    if (accountTypeSelect && selectedType) {
      if (selectedType === 'client' || selectedType === 'patient') {
        accountTypeSelect.value = 'patient';
      } else if (selectedType === 'nurse') {
        accountTypeSelect.value = 'nurse';
      }
    }

    signupForm.addEventListener('submit', function (event) {
      event.preventDefault();

      var fullname = document.getElementById('fullname').value.trim();
      var email = document.getElementById('email').value.trim().toLowerCase();
      var phone = document.getElementById('phone').value.trim();
      var password = document.getElementById('password').value.trim();
      var confirmPassword = document.getElementById('confirmPassword').value.trim();
      var accountType = accountTypeSelect ? accountTypeSelect.value : 'patient';

      if (password !== confirmPassword) {
        alert('Passwords do not match. Please try again.');
        return;
      }

      var users = getUsers();
      var exists = users.some(function (u) {
        return u.email.toLowerCase() === email;
      });

      if (exists) {
        alert('This email is already registered. Please sign in instead.');
        return;
      }

      var newUser = {
        fullname: fullname,
        email: email,
        phone: phone,
        password: password,
        accountType: accountType,
        city: '',
        address: '',
        createdAt: new Date().toISOString().slice(0, 10)
      };

      users.push(newUser);
      saveUsers(users);
      setCurrentUser(newUser, true);

      window.location.href = 'profile.html';
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNavbarAuth();
    initLoginForm();
    initSignupForm();
  });
})();
