# ✨ LUMÉA PARIS — Full-Stack Luxury Cosmetics Store

A full-stack React + Node.js/Express e-commerce web application for a luxury botanical cosmetics & skincare house, organized cleanly into `frontend/` and `backend/`.

---

## 🏗️ Project Architecture

```
├── frontend/                  # React 18 + Vite + Tailwind CSS
│   ├── src/
│   │   ├── api/client.js      # Fetch client using VITE_API_BASE_URL
│   │   ├── components/        # Modular UI components & modals
│   │   ├── data/products.js   # Catalog seed & fallback data
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env                   # Frontend environment config
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── backend/                   # Node.js + Express REST API
│   ├── data/
│   │   ├── store.js           # JSON-backed persistence (db.json)
│   │   └── db.json            # Auto-created at runtime
│   ├── .env                   # Backend environment config
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── package.json               # Root convenience scripts
└── Open_Cosmetics_Store.bat   # One-click Windows launcher
```

---

## 🔌 Backend API Endpoints

- `GET /api/health` — API health check
- `GET /api/products` — Product catalog with category, search, and sort filters
- `GET /api/products/:id` — Product detail + customer reviews
- `POST /api/products/:id/reviews` — Submit & persist a new customer review
- `GET /api/reviews` — Featured customer reviews
- `GET /api/faqs` — Atelier FAQ items
- `POST /api/promo/validate` — Validate promo codes (`GLOW20`, `LUMEA10`, `VIP15`)
- `POST /api/quiz/recommend` — Personalized botanical regimen recommendations
- `POST /api/orders` — Create an order, validate totals server-side, update stock, generate `LUM-XXXXXX` ID
- `GET /api/orders/:orderId` — Look up order status and receipt
- `POST /api/newsletter` — Subscribe to the Luméa Private Club

---

## 🚀 Running the Full-Stack App

1. **Double-click `Open_Cosmetics_Store.bat`** (starts both `backend/` and `frontend/` and opens `http://localhost:3000`), **or**
2. **Manual commands from the root folder:**
   ```bash
   # Terminal 1 — Start Backend API (port 5000)
   npm run start:backend

   # Terminal 2 — Start React Frontend Dev Server (port 3000)
   npm run dev:frontend
   ```
   Or build the frontend into `frontend/dist/` and serve everything from the backend (`http://localhost:5000`):
   ```bash
   npm run build
   npm run start:backend
   ```
