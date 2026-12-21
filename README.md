# 🩸 RaktMitra — वो दोस्ती जो ज़िंदगी बचाए

[![GitHub Repository](https://img.shields.io/badge/GitHub-RaktMitra-dc3545?style=for-the-badge&logo=github)](https://github.com/choyal-17/Raktmitra)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](./LICENSE)
[![MERN Stack](https://img.shields.io/badge/Stack-MERN-success?style=for-the-badge)](https://github.com/choyal-17/Raktmitra)

A full-stack **Blood Donation Management Platform** built with the MERN stack, connecting blood donors, patients in need, and blood banks across India.

🔗 **GitHub Repository:** [https://github.com/choyal-17/Raktmitra](https://github.com/choyal-17/Raktmitra)

---

## 📸 Screenshots

### 🏠 Home Page
![RaktMitra Home Page](./screenshots/home.png)

### ℹ️ Blood Donation Information & Eligibility
![RaktMitra Information Page](./screenshots/info.png)

### 📝 Registration (with Email OTP Verification)
![RaktMitra Registration Page](./screenshots/register.png)

### 🔐 Login
![RaktMitra Login Page](./screenshots/login.png)

### 👨‍💼 Admin Dashboard
![RaktMitra Admin Dashboard](./screenshots/admin.png)

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, Vite, React Router DOM, Axios |
| **UI & Styling** | Bootstrap 5, React-Bootstrap, React Icons, AOS |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB, Mongoose |
| **Auth & Security** | JWT (JSON Web Tokens), bcryptjs, SHA-256 OTP Verification |
| **Email Service** | Nodemailer (Gmail SMTP for OTP verification) |

---

## ✨ Features

- 🔐 **User Authentication & Email OTP Verification** — Secure registration with 6-digit email OTP verification, resend OTP, and JWT-based login
- 💉 **Donor Registration & Search** — Register as a blood donor and search donors by blood group, city, and state
- 🤕 **Patient Registration & Blood Requests** — Register patient requirements with urgency levels and units needed
- 🏥 **Blood Bank Directory** — Browse and filter verified blood banks across Indian states and cities
- ⛺ **Blood Camp Listings** — Create and view upcoming blood donation camps
- 👨‍💼 **Admin Panel** — Role-based admin dashboard to manage donors, patients, and blood banks
- ℹ️ **Donation Guide** — Comprehensive eligibility criteria, deferral rules, and post-donation care
- 📱 **WhatsApp Contact Integration** — Quick contact with donors and patients
- 🌱 **Database Seeding** — One-command MongoDB seed script with realistic dummy data

---

## 📁 Project Structure

```
Raktmitra/
├── raktmitra-frontend/          # React + Vite frontend
│   ├── public/                  # Static images & assets
│   └── src/
│       ├── admin/               # Admin dashboard & management views
│       ├── component/           # Shared UI (Navbar, Sidebar, Home, Auth, Info, Banks)
│       ├── donor/               # Donor registration, list, details & profile
│       ├── patient/             # Patient registration, list & details
│       ├── api.js               # Axios instance with JWT interceptor
│       └── App.jsx              # Routing & role-based access control
├── raktmitra-backend/           # Node.js + Express backend
│   ├── middleware/              # JWT auth & admin role middleware
│   ├── models/                  # Mongoose schemas (User, Donor, Patient, BloodBank, BloodCamp, BloodRequest)
│   ├── routes/                  # REST API routes
│   ├── seed.js                  # MongoDB dummy data seeder
│   └── server.js                # Express app & MongoDB connection
└── screenshots/                 # Project screenshots
```

---

## ⚙️ Setup & Installation

### 1. Clone the repository
```bash
git clone https://github.com/choyal-17/Raktmitra.git
cd Raktmitra
```

### 2. Backend Setup
```bash
cd raktmitra-backend
npm install
```

Create a `.env` file in `raktmitra-backend/`:
```env
MONGO_URI=mongodb://localhost:27017/raktmitra
JWT_SECRET=your_secret_key_here
PORT=8080
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
```

Seed the database with dummy data (optional):
```bash
npm run seed
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd raktmitra-frontend
npm install
npm run dev
```

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:8080`

---

## 🌱 Dummy Data (after seeding)

| Collection | Records |
|------------|---------|
| Users | 11 (1 Admin + 10 Users) |
| Donors | 8 |
| Patients | 8 |
| Blood Banks | 10 |
| Blood Camps | 3 |
| Blood Requests | 5 |

**Predefined Admin Credentials:**
- **Email (ID):** `admin@raktmitra.com`
- **Password:** `Admin@1234`

**Default password for seeded regular users:** `Test@1234`

Sample logins:
- `aarav@example.com` / `Test@1234`
- `priya@example.com` / `Test@1234`
- `rahul@example.com` / `Test@1234`

---

## 🔗 API Endpoints

### Auth & User
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/register` | Register new user & send email OTP |
| `POST` | `/verify-email` | Verify email with 6-digit OTP |
| `POST` | `/resend-otp` | Resend email verification OTP |
| `POST` | `/signin` | Login user & receive JWT |
| `GET` | `/user/details` | Get logged-in user details (protected) |
| `PUT` | `/update` | Update logged-in user profile (protected) |

### Donors
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/user/donor` | List/filter all donors |
| `GET` | `/user/donor/:id` | Get donor by ID or email |
| `POST` | `/user/register` | Register as donor (protected) |

### Patients
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/user/patients` | List all patients |
| `GET` | `/user/patient/:id` | Get patient by ID |
| `POST` | `/user/patient/register` | Register as patient (protected) |

### Blood Banks, Camps & Requests
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/banks` | List all blood banks |
| `POST` | `/admin/add` | Add blood bank (admin) |
| `DELETE` | `/admin/delete/:id` | Delete blood bank (admin) |
| `GET` / `POST` | `/api/camps` | List or create blood camps |
| `GET` / `POST` | `/api/requests` | List or create blood requests |
| `GET` | `/health` | API health check |

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](./LICENSE) file for details.

---

<p align="center">
  Built with ❤️ by <a href="https://github.com/choyal-17">choyal-17</a> — <strong>RaktMitra</strong>
</p>
