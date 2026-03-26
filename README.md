![img.png](thumbnail_al_ilm.png)

# Al-Ilm — Sistem Informasi Quran & Hadits

## ✨ Fitur Utama

- 📖 **Al-Quran Lengkap** — 114 surah dengan teks Arab, latin, terjemahan, dan tafsir singkat
- 📚 **3 Kitab Hadits** — Bukhari, Muslim, Tirmidzi
- 🔍 **Pencarian Canggih** — Cari ayat dan hadits berdasarkan kata kunci (Arab/Indonesia)
- 🌟 **Ayat Harian** — Ayat pilihan otomatis setiap hari
- 🎲 **Hadits Acak** — Hadits pilihan untuk inspirasi harian
- 🔖 **Bookmark** — Simpan ayat dan hadits favorit (perlu login)
- 👤 **Autentikasi** — Register, login, profil, ganti password

## 🚀 Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Frontend | React 18, React Router v6, Zustand, React Query, Framer Motion |
| Backend | Node.js, Express.js |
| Database | PostgreSQL 16 |
| Cache | Redis 7 |
| Deployment | Docker + Docker Compose |
| Reverse Proxy | Nginx |


## ⚡ Cara Menjalankan

### Prasyarat
- Docker & Docker Compose terinstall
- Port 3000, 5000, 5433, 6379 tidak sedang digunakan

### 1. Clone & Jalankan

```bash
# Masuk ke folder project
cd quran-hadits

# Build & jalankan semua service
make build
make up

# Tunggu sampai semua container running (~1-2 menit)
docker compose ps

# Migrate
docker compose exec backend node src/migrations/run.js

# Rollback (Optional if you want drop)
docker compose exec backend node src/migrations/rollback.js

# Seed database dengan data awal
make seed
```

### 2. Akses Aplikasi

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000/api |
| Health Check | http://localhost:5000/health |

### 3. Login Default

| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `Admin@1234` |

## 🔌 API Endpoints

### Auth
```
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh
GET  /api/auth/profile          (auth required)
PUT  /api/auth/profile          (auth required)
PUT  /api/auth/change-password  (auth required)
```

### Al-Quran
```
GET /api/quran/surahs
GET /api/quran/surahs/:id
GET /api/quran/surahs/:surah_id/ayahs/:ayah_number
GET /api/quran/search?q=kata&type=terjemahan
GET /api/quran/daily-verse
```

### Hadits
```
GET /api/hadith/collections
GET /api/hadith/collections/:slug?page=1&limit=20&topic=
GET /api/hadith/hadiths/:id
GET /api/hadith/search?q=kata&collection=bukhari
GET /api/hadith/topics
GET /api/hadith/random
```

### Bookmark (Auth Required)
```
GET    /api/bookmarks?type=ayah
POST   /api/bookmarks
DELETE /api/bookmarks/:id
```

### Stats
```
GET /api/stats
```

## 🛠️ Development (Tanpa Docker)

```bash
# Install dependencies
make install

# Setup PostgreSQL manual dan set .env
# Jalankan migration
cd backend && npm run migrate && npm run seed

# Jalankan backend
make dev-backend   # port 5000

# Jalankan frontend (terminal baru)
make dev-frontend  # port 3000
```

## 🔒 Environment Variables

Backend (`.env`):
```
DB_HOST=postgres
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=Postgres@1234
DB_NAME=quran_hadits
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
```
