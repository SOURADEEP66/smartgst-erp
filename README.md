# SmartGST — Billing & Inventory ERP

A full-stack, GST-compliant billing and inventory management system built for small and medium Indian businesses (shops, wholesalers, distributors). Inspired by desktop ERP tools like BUSY and TallyPrime, reimagined as a modern web application.

![Status](https://img.shields.io/badge/status-active-brightgreen) ![License](https://img.shields.io/badge/license-MIT-blue)

---

## Overview

SmartGST handles the day-to-day operations of a small business: managing products and stock, recording customer and vendor details, creating GST-compliant sales invoices, tracking purchases from vendors, and giving the business owner a live dashboard of sales and tax collected — all with correct Indian GST logic (CGST/SGST for intra-state sales, IGST for inter-state sales) built in from the ground up.

The app is multi-tenant: each registered business gets its own isolated set of products, customers, vendors, and invoices, with authentication enforced on every request.

---

## Features

- **Authentication** — JWT-based login/register, bcrypt password hashing, protected routes
- **Multi-tenant data isolation** — every business only sees its own records
- **Product & inventory management** — full CRUD, live stock tracking, low-stock alerts
- **Customer & vendor management** — full CRUD with GSTIN and state tracking
- **GST-compliant invoicing** — automatic CGST+SGST vs IGST calculation based on buyer/seller state, live tax preview while building an invoice
- **Purchase recording** — restock inventory from vendors with the same transactional safety as sales
- **Dashboard** — today's sales, monthly sales, GST collected (with CGST/SGST/IGST breakdown), low-stock count, top-selling products chart
- **GST reports** — full tax breakdown across all invoices, ready for filing reference
- **Transactional integrity** — every invoice/purchase writes its header, line items, and stock adjustment as a single atomic database transaction

---

## Screenshots

> _Add screenshots here before sharing the repo — Dashboard, Create Invoice, Products page._

| Dashboard | Create Invoice |
|---|---|
| _screenshot placeholder_ | _screenshot placeholder_ |

---

## Tech Stack

**Frontend**
- React (Vite)
- Tailwind CSS
- React Router
- Axios
- Recharts
- Lucide Icons

**Backend**
- Node.js + Express
- MySQL (`mysql2/promise`)
- JWT (`jsonwebtoken`) + `bcrypt`

**Tooling**
- Thunder Client (API testing during development)
- ESLint + Prettier

---

## Project Structure

```
smartgst-erp/
├── client/                 # React frontend
│   └── src/
│       ├── api/             # Axios calls per module
│       ├── components/      # Layout, common, dashboard components
│       ├── context/         # AuthContext
│       ├── pages/           # Route-level pages
│       ├── routes/          # ProtectedRoute
│       └── utils/           # Shared constants
│
└── server/                 # Express backend
    ├── config/               # MySQL connection pool
    ├── controllers/          # Business logic per module
    ├── middleware/           # Auth middleware
    ├── routes/               # Route definitions
    ├── utils/                # GST calculation engine
    └── tests/                # GST utility test cases
```

---

## Database Schema

Core tables: `users`, `products`, `customers`, `vendors`, `invoices`, `invoice_items`, `purchases`, `purchase_items`. All business-data tables are scoped by `user_id` for multi-tenancy. Money fields use `DECIMAL`, never `FLOAT`, to avoid rounding errors in tax calculations.

---

## Installation & Setup

### Prerequisites
- Node.js (v18+)
- MySQL (v8+)

### 1. Clone the repository

```bash
git clone https://github.com/SOURADEEP66/smartgst-erp.git
cd smartgst-erp
```

### 2. Backend setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env` with your MySQL credentials and a JWT secret:

```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=smartgst_erp
JWT_SECRET=your_secret_key
```

Create the database and tables (see `database/schema.sql` if included, or run the migration SQL from the setup docs), then start the server:

```bash
npx nodemon index.js
```

Backend runs at `http://localhost:5000`.

### 3. Frontend setup

```bash
cd client
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

### 4. Register your first account

Go to `http://localhost:5173/register`, create a business account, then log in.

---

## API Documentation

All routes below are prefixed with `/api`. Routes marked 🔒 require a valid JWT in the `Authorization: Bearer <token>` header.

### Auth
| Method | Route | Description |
|---|---|---|
| POST | `/auth/register` | Register a new business account |
| POST | `/auth/login` | Log in, returns JWT + user info |
| GET | `/auth/me` 🔒 | Get current logged-in user |

### Products
| Method | Route | Description |
|---|---|---|
| GET | `/products` 🔒 | List all products for the logged-in business |
| POST | `/products` 🔒 | Create a product |
| PUT | `/products/:id` 🔒 | Update a product |
| DELETE | `/products/:id` 🔒 | Delete a product |

### Customers / Vendors
| Method | Route | Description |
|---|---|---|
| GET / POST | `/customers`, `/vendors` 🔒 | List / create |
| PUT / DELETE | `/customers/:id`, `/vendors/:id` 🔒 | Update / delete |

### Invoices
| Method | Route | Description |
|---|---|---|
| GET | `/invoices` 🔒 | List all invoices |
| POST | `/invoices` 🔒 | Create invoice — calculates GST, deducts stock, all in one transaction |
| GET | `/invoices/:id` 🔒 | Get invoice with line items |

### Purchases
| Method | Route | Description |
|---|---|---|
| GET | `/purchases` 🔒 | List all purchases |
| POST | `/purchases` 🔒 | Record purchase — increases stock, all in one transaction |
| GET | `/purchases/:id` 🔒 | Get purchase with line items |

### Dashboard
| Method | Route | Description |
|---|---|---|
| GET | `/dashboard/sales-summary` 🔒 | Today's and monthly sales |
| GET | `/dashboard/gst-summary` 🔒 | CGST/SGST/IGST collected this month |
| GET | `/dashboard/low-stock` 🔒 | Products at or below their stock threshold |
| GET | `/dashboard/top-products` 🔒 | Top-selling products by quantity |

---

## GST Calculation Logic

Every invoice line item is calculated as:

```
taxable = qty × rate − discount
tax     = taxable × gstRate / 100
total   = taxable + tax
```

If the buyer and seller are in the **same state**, tax is split evenly into CGST + SGST. If they're in **different states**, the full amount is charged as IGST — matching real Indian GST law. This logic lives in a single reusable utility (`server/utils/gst.util.js`) with unit test coverage.

---

## Deployment

- **Backend** → Render (Node web service, environment variables set in dashboard)
- **Frontend** → Vercel (Vite build, API base URL pointed at the deployed backend)

---

## Future Enhancements

- Invoice PDF generation and download
- Payment status tracking (partial payments, payment history)
- Role-based permissions (admin vs staff)
- CSV/Excel export for reports
- AI-assisted invoice entry from natural language ("sold 2 keyboards at ₹800 in West Bengal")
- Email invoices directly to customers

---

## Author

Built by [Souradeep](https://github.com/SOURADEEP66) as a portfolio project demonstrating full-stack development, relational database design, and real-world GST business logic.

## License

MIT
