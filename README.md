# 🌱 Feeding Communities & Smart Cooking

A full-stack platform that connects restaurants with surplus food to families and NGOs — reducing food waste, powered by AI.

**Features:** Real-time surplus food listings · AI recipe generator · Image ingredient scanning · Live WebSocket notifications · Interactive map · Community recipes · Role-based dashboards (Admin / Restaurant / NGO / User)

---

## 🧰 Prerequisites

Make sure the following are installed before you start:

| Tool | Version | Download |
|------|---------|----------|
| PHP | 8.2+ | Included in XAMPP |
| Composer | Latest | https://getcomposer.org |
| Node.js | 18+ | https://nodejs.org |
| XAMPP | Latest | https://apachefriends.org |
| Git | Latest | https://git-scm.com |

---

## ⚙️ Step-by-Step Setup

### Step 1 — Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/feeding-communities.git
cd feeding-communities
```

---

### Step 2 — Start MySQL via XAMPP

1. Open **XAMPP Control Panel**
2. Click **Start** next to **MySQL**
3. Make sure it turns green

> ⚠️ If MySQL fails to start, delete these two files and try again:
> - `C:\xampp\mysql\data\ib_logfile0`
> - `C:\xampp\mysql\data\ib_logfile1`

---

### Step 3 — Create the database

1. Open your browser and go to `http://localhost/phpmyadmin`
2. Click **New** in the left sidebar
3. Name it `feeding_communities`
4. Click **Create**

---

### Step 4 — Set up the backend

```bash
cd backend
```

**4a. Install PHP dependencies**
```bash
composer install
```

**4b. Create your environment file**
```bash
cp .env.example .env
```

**4c. Generate the app key**
```bash
php artisan key:generate
```

**4d. Set up your Groq API key**

Open `backend/.env` and replace the Groq key:
```
GROK_API_KEY=your_groq_api_key_here
```

To get a free Groq API key:
1. Go to https://console.groq.com
2. Sign up (free)
3. Click **API Keys** → **Create API Key**
4. Copy the key (starts with `gsk_`)

**4e. Run migrations and seed demo data**
```bash
php artisan migrate --seed
```

**4f. Create the storage link**
```bash
php artisan storage:link
```

---

### Step 5 — Set up the frontend

```bash
cd ../frontend
npm install
```

---

### Step 6 — Run the project

You need **3 terminals** open at the same time:

**Terminal 1 — Laravel API server**
```bash
cd backend
php artisan serve
```
→ Runs at http://localhost:8000

**Terminal 2 — Reverb WebSocket server** (real-time notifications)
```bash
cd backend
php artisan reverb:start
```
→ Runs at ws://localhost:8080

**Terminal 3 — React frontend**
```bash
cd frontend
npm run dev
```
→ Runs at http://localhost:3000

**Open http://localhost:3000 in your browser — you're done! 🎉**

---

## 👤 Demo Accounts

All accounts use the password: **`password`**

| Role | Email | Access |
|------|-------|--------|
| Admin | admin@feedingcommunities.com | Full platform control |
| Restaurant | pizza@example.com | Post surplus food, manage claims |
| NGO | ngo@example.com | Browse & claim food in bulk |
| User | user@example.com | Browse food, AI recipes, community |

---

## 🤖 AI Features

The app uses **Groq API** (free) for:
- **Recipe generation** — generates full recipes from your ingredients (`llama-3.3-70b-versatile`)
- **Image scanning** — scan a fridge photo to detect ingredients (`meta-llama/llama-4-scout-17b-16e-instruct`)
- **Surplus prediction** — predicts what food a restaurant will have surplus of

Without a Groq API key, the AI features will return errors but everything else will still work.

---

## 📁 Project Structure

```
feeding-communities/
├── backend/          ← Laravel 11 (PHP API, port 8000)
│   ├── app/
│   │   ├── Http/Controllers/
│   │   ├── Models/
│   │   ├── Services/          ← GrokService (AI)
│   │   └── Events/            ← Real-time broadcasting
│   ├── routes/
│   │   ├── api.php
│   │   └── channels.php       ← WebSocket channel auth
│   └── .env.example
│
├── frontend/         ← React + Vite (port 3000)
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── api/               ← Axios API calls
│   │   └── store/             ← Zustand auth store
│   └── .env (auto-generated from backend .env VITE_ vars)
│
└── README.md
```

---

## 🔧 Common Issues

**MySQL won't start in XAMPP**
> Delete `C:\xampp\mysql\data\ib_logfile0` and `ib_logfile1`, then start again.

**`php artisan migrate` fails**
> Make sure MySQL is running and the `feeding_communities` database exists in phpMyAdmin.

**Frontend shows blank page / API errors**
> Make sure the backend is running on port 8000. Check `frontend/.env` — `VITE_API_URL` must be `http://localhost:8000/api`.

**Notifications not showing in real-time**
> Make sure Terminal 2 (`php artisan reverb:start`) is running.

**AI features return errors**
> Check that `GROK_API_KEY` in `backend/.env` is a valid Groq key starting with `gsk_`.

**"Location blocked" when clicking Get My Location**
> Click the lock icon in the browser address bar → reset location permission → try again.

**Password reset link**
> In development, emails are written to `backend/storage/logs/laravel.log`. Search for `reset` in that file to find the link.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Laravel 11, PHP 8.2 |
| Frontend | React 18, Vite, Tailwind CSS |
| Database | MySQL (via XAMPP) |
| Auth | Laravel Sanctum (token-based) |
| Real-time | Laravel Reverb (WebSockets) |
| AI | Groq API — Llama 3.3 70B |
| Maps | Leaflet.js + OpenStreetMap |
| State | Zustand |
| HTTP | Axios |
