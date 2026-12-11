# Re3aya — Trusted Home Nursing Care Platform

**Re3aya** is a responsive front-end web platform that connects patients and families across Egypt with licensed male and female home-care nurses for home visits, vital signs monitoring, lab sample collection, medication management, wound dressing, and elderly care.

🌐 **Live Demo:** [https://abdonagah73.github.io/Re3aya/](https://abdonagah73.github.io/Re3aya/)

---

## Table of Contents

- [Key Features](#key-features)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Project Structure & Files](#project-structure--files)
- [How to Run Locally](#how-to-run-locally)
- [How to Use the Application](#how-to-use-the-application)
- [URL Query Parameters](#url-query-parameters)
- [Browser Storage Schema](#browser-storage-schema)
- [Dataset Overview](#dataset-overview)

---

## Key Features

- **Home & Overview (`index.html`):** Full-height hero section, audience pathways for both Patients/Families and Qualified Nurses, About Us section, SEO/Open Graph/Twitter meta tags, and a unified responsive navigation bar.
- **Licensed Nurses Directory (`pages/nurses.html`):**
  - Displays **36 verified nurses** (16 female, 20 male) loaded dynamically from `data/nurses.json`.
  - Real-time debounced search (name, specialty, bio, city, phone, gender, services).
  - Multi-filter controls: **Gender**, **Service / Specialty**, **Available Only** toggle, and **5 Sort Modes** (Recommended, Most Experienced, Highest Rated, Lowest Price, Youngest First).
  - Client-side pagination (**12 nurses per page**), loading skeleton shimmer states, empty-state reset, and SVG-initials avatar fallback on image error.
- **Interactive Home Visit Booking (`pages/booking.html`):**
  - Switch between all 36 nurses via a sticky sidebar summary showing photo, availability, rating, specialty, experience, city, phone, bio, weekly schedule chips, and visit fee.
  - Dynamic service selector populated from the chosen nurse's offered services.
  - Interactive time-slot picker with visual states (**Available**, **Selected**, **Booked**) and **double-booking prevention** per `(nurseId, date, time)` persisted in `localStorage`.
  - Full client-side form validation (date >= today, name >= 2 chars, phone >= 8 digits, address >= 5 chars, required time slot).
  - Instant **Booking Confirmation Receipt** with unique reference code (`RE3-XXXXXX`) and a **My Bookings** list with one-click cancellation.
- **Home Care Plans & Pricing (`pages/plans.html`):** Compares 3 monthly care packages (*Weekly Follow-Up* — 1,200 EGP, *Hospital at Home* — 2,800 EGP, *Elderly & Full Care* — 4,500 EGP) plus an integrated subscription/payment form.
- **Home Nursing Services (`pages/services.html`):** Showcases 6 core medical services with direct deep-links into the pre-filtered Nurses Directory (`nurses.html?service=...`).
- **Authentication & User Profile Dashboard (`pages/login.html`, `pages/signin.html`, `pages/profile.html`):**
  - Client-side registration (Patient/Family or Nurse), sign-in with **Remember Me** (`localStorage` vs `sessionStorage`), and dynamic navbar state (`Hi, <FirstName>` + `Logout`).
  - Protected Profile dashboard with booking statistics (Total, Upcoming, Completed), **Upcoming / Past** booking tabs, and inline **Edit Personal Information** form synced back to stored accounts.

---

## Screenshots

| Home Page | Nurses Directory |
| :---: | :---: |
| ![Home Page](docs/screenshots/01-home.png) | ![Nurses Directory](docs/screenshots/02-nurses-directory.png) |

| Booking Form & Time Slots | Booking Confirmation & My Bookings |
| :---: | :---: |
| ![Booking Form](docs/screenshots/04-booking-form.png) | ![Booking Confirmed](docs/screenshots/05-booking-confirmed.png) |

| Plans & Pricing | Home Nursing Services |
| :---: | :---: |
| ![Plans & Pricing](docs/screenshots/06-plans.png) | ![Services](docs/screenshots/07-services.png) |

| Sign In | User Profile Dashboard |
| :---: | :---: |
| ![Sign In](docs/screenshots/08-login.png) | ![Profile Dashboard](docs/screenshots/10-profile-dashboard.png) |

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Markup** | Semantic HTML5, JSON-LD (`Schema.org` `MedicalBusiness` & `Service`), Open Graph & Twitter Cards |
| **Styling** | CSS3 Custom Properties, [Bootstrap 5.3.8](https://getbootstrap.com/) (CDN), [Bootstrap Icons 1.11.3](https://icons.getbootstrap.com/) (CDN), Google Fonts (`Rubik`) |
| **Logic** | Vanilla JavaScript (zero framework or build step required) |
| **Data & Persistence** | Static JSON (`data/nurses.json`), Browser `localStorage` & `sessionStorage` |
| **Assets** | Optimized `.webp` photography + `.png` favicon/touch icons + `.jpg` Open Graph banner |

---

## Project Structure & Files

```text
Re3aya/
├── index.html                  # Main landing page (Hero, Audience Cards, About Us, Footer)
├── README.md                   # Complete project documentation & usage guide
├── .gitignore                  # Git ignore rules
│
├── pages/                      # Secondary application pages
│   ├── nurses.html             # Searchable, filterable, paginated directory of 36 nurses
│   ├── booking.html            # Appointment booking form, nurse switcher, time slots & My Bookings
│   ├── plans.html              # Monthly home care packages & subscription form
│   ├── services.html           # 6 core nursing services with pre-filtered links to nurses.html
│   ├── login.html              # User Sign In page
│   ├── signin.html             # Create Account page (Patient / Family or Nurse)
│   └── profile.html            # Protected User Profile dashboard, stats, booking tabs & edit form
│
├── css/                        # Page-specific & shared stylesheets
│   ├── home-style.css          # Core brand tokens (#247C86 teal), navbar, hero, cards & footer
│   ├── nurse-booking.css       # Design tokens, filter panel, nurse cards, badges, time slots, skeletons & reduced motion
│   ├── plans.css               # Pricing card borders, featured plan highlight & payment section background
│   ├── services.css            # Service cards hover elevation & large teal icons
│   ├── login.css               # Full-viewport auth background overlay & centered login card
│   ├── signin.css              # Full-viewport auth background overlay & centered sign-up card
│   └── profile.css             # Stat cards, circular avatar, account type badge, booking tabs & status pills
│
├── js/                         # Modular client-side JavaScript
│   ├── auth.js                 # Unified auth module (navbar state, Sign In, Sign Up, Remember Me, Logout)
│   ├── nurses.js               # Fetches nurses.json, URL query filters, search debounce, sorting, DOM card rendering & pagination
│   ├── booking.js              # Fetches nurses.json, nurse switcher, slot locking, form validation, receipt & localStorage bookings
│   └── profile.js              # Route guard, user profile rendering, stats calculation, Upcoming/Past tabs & inline profile editing
│
├── data/
│   └── nurses.json             # Dataset of 36 nurses (16 Female, 20 Male) with bio, city, services, pricing, ratings & slots
│
├── img/
│   ├── nurse-heart.webp        # Hero & auth pages background image
│   ├── patient_image.webp      # Home page "For Patients & Families" card image
│   ├── nurse_image.webp        # Home page "For Qualified Nurses" card image
│   ├── about us.webp           # Home page About Us section photo
│   ├── favicon.png             # Browser tab favicon
│   ├── apple-touch-icon.png    # iOS home-screen icon
│   ├── og-image.jpg            # 1200x630 Open Graph / Twitter share preview image
│   └── nurses/
│       ├── female/             # 16 female nurse portrait images (.webp)
│       └── male/               # 20 male nurse portrait images (.webp)
│
└── docs/
    └── screenshots/            # Application preview screenshots used in README.md
```

---

## How to Run Locally

> **Important:** Because `pages/nurses.html` and `pages/booking.html` load `../data/nurses.json` using `fetch()`, opening the HTML files directly via `file://` will be blocked by browser CORS policies. Always serve the project over a local HTTP server.

### Option 1 — Python Built-in HTTP Server (Recommended)
```bash
# From the project root folder:
python -m http.server 8000
```
Then open [http://localhost:8000](http://localhost:8000) in your browser.

### Option 2 — VS Code Live Server
1. Open the project folder in **Visual Studio Code**.
2. Install the **Live Server** extension (Ritwick Dey).
3. Right-click `index.html` and select **Open with Live Server**.

### Option 3 — Node.js (`npx serve`)
```bash
npx serve .
```
Open the local URL printed in your terminal (typically `http://localhost:3000`).

---

## How to Use the Application

### 1. Browse & Filter Nurses
1. Open **Nurses** (`pages/nurses.html`) from the top navbar or click **Book now** on any service card in **Services** (`pages/services.html`).
2. Use the search bar to search by nurse name, specialty, city, or phone number.
3. Combine **Gender**, **Service / Specialty**, **Sort By**, and the **Available only** toggle to narrow results.
4. Click **Book Now** on any available nurse card to jump directly to their booking page.

### 2. Book a Home Nursing Visit
1. On **Book Visit** (`pages/booking.html`), confirm or switch the selected nurse from the left sidebar dropdown.
2. Select a **Service**, pick a **Visit Date** (today or later), and click an available **Time Slot**.
3. Enter the patient's **Full Name**, **Phone Number**, **Home Address**, and optional **Medical Notes**.
4. Click **Confirm Booking** to receive a `RE3-XXXXXX` confirmation receipt. The booked slot automatically locks as **Booked** to prevent double-booking and appears in **My Bookings** below (where it can also be cancelled).

### 3. Create an Account & Manage Your Profile
1. Click **Create Account** (`pages/signin.html`), enter your details, choose **Patient / Family** or **Nurse**, and submit.
2. You are automatically signed in and redirected to **My Profile** (`pages/profile.html`), while the navbar updates to show `Hi, <FirstName>` and `Logout`.
3. On **My Profile**, view your booking statistics, toggle between **Upcoming** and **Past** bookings, or click **Edit Profile** to update your name, email, phone, city, and address.
4. Returning users can sign in via **Sign In** (`pages/login.html`) with optional **Remember Me** persistence.

---

## URL Query Parameters

| Page | Parameter | Example | Behavior |
| :--- | :--- | :--- | :--- |
| `pages/nurses.html` | `service` | `nurses.html?service=Elderly%20Care` | Pre-selects the Service/Specialty filter |
| `pages/nurses.html` | `gender` | `nurses.html?gender=Female` | Pre-selects `Male` or `Female` gender filter |
| `pages/nurses.html` | `q` | `nurses.html?q=Cairo` | Pre-fills the search input and filters results |
| `pages/booking.html` | `id` | `booking.html?id=5` | Pre-selects the nurse with matching `id` from `nurses.json` |
| `pages/signin.html` | `type` | `signin.html?type=nurse` | Pre-selects `nurse` or `patient` (also accepts `client`) in Account Type |

---

## Browser Storage Schema

Re3aya runs 100% client-side with no backend server required, storing state in the browser:

| Storage Key | Storage Location | Purpose |
| :--- | :--- | :--- |
| `re3aya_users` | `localStorage` | JSON array of all registered user accounts (`fullname`, `email`, `phone`, `password`, `accountType`, `city`, `address`, `createdAt`) |
| `re3aya_currentUser` | `localStorage` (if Remember Me) or `sessionStorage` | Currently authenticated user object; controls navbar buttons and protects `pages/profile.html` |
| `re3aya_bookings` | `localStorage` | JSON array of all booked visits (`ref`, `nurseId`, `nurseName`, `nursePhoto`, `service`, `date`, `time`, `price`, `pricePerVisit`, `status`, `patientName`, `patientPhone`, `patientAddress`, `notes`, `createdAt`) |

---

## Dataset Overview

`data/nurses.json` contains **36 licensed nurse profiles**:
- **Gender split:** 16 Female, 20 Male
- **Availability:** 30 Available, 6 Currently Busy
- **Specialties (6 nurses each):** Home Nursing Visits, Vital Signs Monitoring, Lab Sample Collection, Medication Management, Wound Care & Dressing, Elderly Care
- **Cities covered (8):** Cairo, Giza, Alexandria, New Cairo, Sheikh Zayed, Maadi, Heliopolis, Nasr City
- **Pricing range:** 250 – 550 EGP per home visit
- **Experience range:** 2 – 13 years | **Ratings:** 4.5 – 4.9 ★
