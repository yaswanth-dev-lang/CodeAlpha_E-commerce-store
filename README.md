# NovaMart — Full-Stack E-Commerce Platform

A modern, responsive, commercial-grade e-commerce web application built with **HTML5, CSS3, Vanilla JavaScript (ES6+)**, **Node.js, Express.js**, and **MySQL** — with zero frontend UI frameworks.

## Key Features
- **Responsive Storefront**: Clean light/dark theme (`[data-theme="dark"]`), sticky glass navbar, live search suggestions, hero banner, categories, featured/trending/new arrival sections, special offers, testimonials, newsletter, and custom 404 page.
- **Full Product Catalog**: Multi-filter sidebar (category, search, price range, sale, stock), sorting (newest, popularity, price, rating, discount), pagination, product details with multi-image gallery, customer reviews & ratings, related products, and recently viewed items.
- **JWT + bcrypt Authentication**: Customer registration/login/logout, separate admin authentication, protected routes, profile management, and password change.
- **Shopping Cart & Coupons**: MySQL-persisted cart for logged-in users (with guest localStorage fallback that auto-syncs on login), real-time stock enforcement, automatic subtotal/delivery calculation, and coupon validation (`WELCOME15`, `SAVE20`, `NOVA10`).
- **Checkout & Order Tracking**: Saved address quick-fill, transactional order creation (`FOR UPDATE` stock locking), Cash on Delivery & Simulated Demo Payment Gateway, order confirmation with status timeline, and order history.
- **Customer Dashboard**: Profile editor, order history & tracking, saved addresses CRUD, wishlist, and password settings.
- **Admin Console**: KPI overview (revenue, orders, products, customers, low-stock alerts), full product & category CRUD, image upload endpoint, order status management, and customer activation/deactivation.

## Tech Stack
- **Frontend**: HTML5, CSS3 (Flexbox & Grid + CSS custom properties), Vanilla ES6+ JavaScript
- **Backend**: Node.js, Express.js, JWT, bcryptjs, Helmet, CORS, Multer, express-rate-limit
- **Database**: MySQL 8+ (`mysql2/promise` with 100% parameterized queries, 13 relational tables)

## Project Structure
```
Estore/
├── database/
│   ├── schema.sql          # 13 normalized tables with FKs, indexes, timestamps
│   └── seed.sql            # 6 categories, 18 products, images, coupons, reviews, demo users
├── backend/
│   ├── config/             # DB pool & env config
│   ├── controllers/        # Express route handlers
│   ├── middleware/         # JWT auth, admin auth, error handler, multer upload
│   ├── models/             # Parameterized SQL data access layer
│   ├── routes/             # Modular REST API routers
│   ├── services/           # Auth, pricing & transactional order services
│   ├── utils/              # AppError, asyncHandler, validators, dbInit.js
│   ├── server.js           # Express server entry point
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── index.html          # Homepage
    ├── css/                # variables, base, layout, components, pages, admin
    ├── js/                 # Modular ES6+ API & page controllers
    ├── pages/              # products, product, cart, checkout, order-confirmation, login, register, dashboard, admin, 404
    └── assets/             # favicon.svg
```

## Setup Instructions

### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment Variables
Copy `backend/.env.example` to `backend/.env` and update your MySQL credentials and JWT secret:
```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=ecommerce_db
JWT_SECRET=replace_with_a_long_random_secret_key
```

### 3. Initialize & Seed MySQL Database
You can run the built-in initializer from `backend/`:
```bash
npm run db:init
```
Or import manually via MySQL CLI / Workbench:
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p ecommerce_db < database/seed.sql
```

### 4. Start the Server
```bash
cd backend
npm start
# or for watch mode:
npm run dev
```

Open **http://localhost:5000** in your browser.
- **Storefront**: `http://localhost:5000`
- **Admin Console**: `http://localhost:5000/pages/admin.html`
- **Health Check**: `http://localhost:5000/api/health`

## Demo Credentials
| Role | Email | Password |
|---|---|---|
| Customer | `alex@novamart.com` | `Demo1234!` |
| Admin | `admin@novamart.com` | `Admin1234!` |

## Promo Codes
| Code | Discount | Min Order |
|---|---|---|
| `WELCOME15` | 15% off (up to $60) | $50 |
| `SAVE20` | $20 off | $120 |
| `NOVA10` | 10% off (up to $40) | $0 |

## REST API Overview
- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/admin/login`
- **Catalog**: `GET /api/products`, `GET /api/products/suggestions`, `GET /api/products/featured`, `GET /api/products/trending`, `GET /api/products/new-arrivals`, `GET /api/products/:idOrSlug`, `GET /api/products/:id/related`, `GET /api/categories`
- **Cart (Auth)**: `GET/DELETE /api/cart`, `POST /api/cart/items`, `PUT/DELETE /api/cart/items/:productId`, `POST /api/cart/apply-coupon`
- **Orders (Auth)**: `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id`
- **Users (Auth)**: `GET/PUT /api/users/profile`, `PUT /api/users/password`, `GET/POST/PUT/DELETE /api/users/addresses`
- **Wishlist & Reviews**: `GET /api/wishlist`, `POST/DELETE /api/wishlist/:productId`, `GET/POST /api/products/:productId/reviews`, `DELETE /api/reviews/:id`
- **Admin (Admin Auth)**: `GET /api/admin/stats`, CRUD on `/api/admin/products`, `/api/admin/categories`, `/api/admin/coupons`, `GET /api/admin/orders`, `PATCH /api/admin/orders/:id/status`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/status`
