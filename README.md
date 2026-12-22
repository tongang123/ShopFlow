# ShopFlow — Laravel + Inertia.js + React E-Commerce

A full-stack e-commerce learning project built with **Laravel 12**, **Inertia.js**, **React**, and **Tailwind CSS**, featuring two server-enforced roles (**Admin** and **Customer**).

## Features

### Roles & Security
- Session-based authentication (`/login`, `/register`, `/logout`) with login rate limiting (5 attempts / minute) and role-aware post-login redirects.
- Public registration always creates `customer` accounts (`role` is excluded from mass assignment).
- Server-side middleware (`admin`, `customer`) and model policies (`CartItemPolicy`, `OrderPolicy`) enforce strict access boundaries.

### Customer Storefront
- Product catalog (`/`) with category filters, keyword search, price/date sorting, and pagination.
- Product detail page (`/products/{slug}`) with live stock status and Add to Cart.
- Persistent database-backed shopping cart (`/cart`) with stock validation, live navbar badge, and quantity recovery controls.
- Transactional Cash-on-Delivery checkout (`/checkout`) computing prices strictly from locked database rows, decrementing stock atomically, and capturing immutable order item snapshots.
- Personal order history (`/orders`, `/orders/{order}`) and pending order cancellation with automatic stock restoration.

### Admin Panel (`/admin/*`)
- **Dashboard (`/admin/dashboard`):** Revenue (excluding cancelled orders), order/customer/product KPIs, recent orders, and low-stock alerts (`stock <= 5`).
- **Categories (`/admin/categories`):** Full CRUD with unique slug generation and protection against deleting categories that still contain products.
- **Products (`/admin/products`):** Searchable/filterable CRUD with dollar-to-cents conversion, image uploads (`jpg`, `jpeg`, `png`, `webp` up to 2MB), automatic old-image cleanup, and order-history-safe deletion.
- **Orders (`/admin/orders`):** Status filtering, customer/order search, and strict status transition enforcement (`pending -> processing | cancelled`, `processing -> shipped | cancelled`, `shipped -> delivered`) with automatic stock restoration on cancellation.

## Demo Accounts (Seeded)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `password` |
| **Customer** | `customer@example.com` | `password` |

## Running Locally

1. **Migrate and seed the SQLite database:**
   ```powershell
   php artisan migrate:fresh --seed
   php artisan storage:link
   ```
   *(To switch to MySQL later, update `DB_CONNECTION=mysql` and credentials in `.env`, then re-run `php artisan migrate:fresh --seed`.)*

2. **Build frontend assets (or run Vite dev server):**
   ```powershell
   npm run build
   # Or for hot-reload during development:
   npm run dev
   ```

3. **Start the Laravel server:**
   ```powershell
   php artisan serve
   ```
   Open [http://127.0.0.1:8000](http://127.0.0.1:8000) in your browser.

4. **Run the automated test suite:**
   ```powershell
   php artisan test
   ```
