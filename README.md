# 🗄️ MediaVault

A personal image storage and API platform. Upload images via dashboard or API key, store them on the server, and browse your gallery.

---

## 📁 Project Structure

```
mediavault/
├── server/                     # Express.js backend
│   ├── config/
│   │   └── multer.js           # File upload configuration
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── apiKeyController.js
│   │   └── uploadController.js
│   ├── middleware/
│   │   ├── auth.js             # JWT middleware
│   │   └── apiKeyAuth.js       # API key middleware
│   ├── models/
│   │   ├── User.js
│   │   ├── ApiKey.js
│   │   └── Image.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── apikey.js
│   │   └── upload.js
│   ├── uploads/                # Stored image files (auto-created)
│   ├── .env.example
│   ├── index.js
│   └── package.json
│
└── client/                     # React.js frontend
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── ApiKeyPanel.js
    │   │   ├── ImageGallery.js
    │   │   └── UploadForm.js
    │   ├── context/
    │   │   ├── AuthContext.js
    │   │   └── ToastContext.js
    │   ├── pages/
    │   │   ├── LoginPage.js
    │   │   ├── RegisterPage.js
    │   │   └── DashboardPage.js
    │   ├── utils/
    │   │   └── api.js
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    ├── .env.example
    ├── tailwind.config.js
    ├── postcss.config.js
    └── package.json
```

---

## ⚙️ Prerequisites

- Node.js v18+
- MongoDB (local or Atlas)
- npm

---

## 🚀 Installation

### 1. Clone / unzip the project

```bash
cd mediavault
```

### 2. Set up the backend

```bash
cd server
npm install
cp .env.example .env
# Edit .env with your values (see below)
```

### 3. Set up the frontend

```bash
cd ../client
npm install
cp .env.example .env
# Edit .env if your backend runs on a different port
```

---

## 🔑 Environment Variables

### server/.env

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/mediavault
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

### client/.env

```env
REACT_APP_API_URL=http://localhost:5000/api
```

> If you use the `proxy` field in client/package.json (already set to `http://localhost:5000`), you can leave `REACT_APP_API_URL` unset during development. Set it explicitly for production builds.

---

## 🍃 MongoDB Setup

**Option A – Local MongoDB**

Install MongoDB Community Edition and start it:
```bash
mongod --dbpath /data/db
```
Use `MONGO_URI=mongodb://localhost:27017/mediavault`

**Option B – MongoDB Atlas (cloud)**

1. Create a free cluster at https://cloud.mongodb.com
2. Allow your IP in Network Access
3. Create a database user
4. Copy the connection string and set it as `MONGO_URI`

---

## ▶️ Run Commands

**Backend** (from `server/`):
```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

**Frontend** (from `client/`):
```bash
npm start
```

The React app opens at **http://localhost:3000**  
The API runs at **http://localhost:5000**

---

## 📡 API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register a new user |
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET | `/api/auth/me` | JWT | Get current user |
| POST | `/api/apikey/generate` | JWT | Generate / regenerate API key |
| GET | `/api/apikey` | JWT | Get current API key |
| POST | `/api/upload` | JWT **or** API Key | Upload an image |
| GET | `/api/upload/images` | JWT | List user's images (paginated) |
| DELETE | `/api/upload/:id` | JWT | Delete an image |

### Upload via API key (curl example)

```bash
curl -X POST http://localhost:5000/api/upload \
  -H "x-api-key: mv_your_api_key_here" \
  -F "image=@/path/to/photo.jpg"
```

---

## ✨ Features

- JWT-based authentication (register / login)
- Secure password hashing with bcrypt
- API key generation (one per user, regeneratable)
- Dashboard image upload with drag-and-drop + progress bar
- Programmatic upload via `x-api-key` header
- Images stored in `server/uploads/` and served statically
- MongoDB metadata storage
- Paginated image gallery with lightbox preview
- Image deletion (removes from disk + database)
- Toast notification system
- Fully responsive Tailwind CSS UI
