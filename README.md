# Zivara — Premium Luxury Jewellery eCommerce Platform

A full-stack, production-ready luxury jewellery eCommerce platform built for the Indian market with national/global scale capabilities.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS + Framer Motion |
| Backend | Node.js + Express.js |
| Database | PostgreSQL 16 |
| Cache | Redis 7 |
| Media | Cloudinary |
| Payments | Razorpay (UPI, Cards, NetBanking, COD) |
| Auth | JWT + Google OAuth + OTP |
| DevOps | Docker + Nginx + GitHub Actions |

## Quick Start (Development)

### Prerequisites
- Docker & Docker Compose
- Node.js 20+
- npm 9+

### 1. Clone and configure
```bash
git clone <repo-url>
cd Zivara
cp .env.example backend/.env
# Edit backend/.env with your credentials
```

### 2. Start all services
```bash
docker-compose up -d
```

Services will be available at:
- **Storefront**: http://localhost:3000
- **Admin Panel**: http://localhost:3001
- **API**: http://localhost:5000/api
- **API Docs**: http://localhost:5000/api-docs

### 3. Run locally without Docker
```bash
# Backend
cd backend && npm install && npm run dev

# Frontend (new terminal)
cd frontend && npm install && npm run dev

# Admin (new terminal)
cd admin && npm install && npm run dev
```

## Project Structure
```
Zivara/
├── frontend/          # Customer storefront (React + Vite, port 3000)
├── backend/           # REST API (Express + PostgreSQL, port 5000)
├── admin/             # Admin panel (React + Vite, port 3001)
├── nginx/             # Reverse proxy configuration
├── docker-compose.yml # Development orchestration
└── docker-compose.prod.yml # Production orchestration
```

## Features

### Customer
- Browse products with advanced filters (category, price, metal, occasion, gemstone)
- Product detail with image zoom and variant selection
- Cart & Wishlist management
- Secure checkout with Razorpay (UPI, Cards, GPay, PhonePe, Paytm, COD)
- Order tracking with real-time status updates
- Discount coupons
- Reviews & ratings
- Personalized recommendations

### Admin
- Product & catalogue management (single + bulk CSV import)
- Inventory management with low-stock alerts
- Order management & status updates
- Customer management
- Coupon management
- Sales analytics & reporting
- Banner/homepage content management

## Payment Integration (Razorpay)
Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `backend/.env`.
For testing, use Razorpay test credentials and test cards from their dashboard.

## Deployment

### Production with Docker
```bash
# Build and start production stack
docker-compose -f docker-compose.prod.yml up -d

# Run migrations
docker-compose exec backend npm run migrate
```

### Recommended Cloud Setup
- **App Server**: AWS EC2 / DigitalOcean Droplet (4GB RAM minimum)
- **Database**: AWS RDS PostgreSQL or Supabase
- **Cache**: AWS ElastiCache Redis
- **Media**: Cloudinary (already integrated)
- **CDN**: CloudFront / Cloudflare
- **CI/CD**: GitHub Actions (pre-configured)

## Environment Variables
Copy `.env.example` to `backend/.env` and fill in all values.
See `.env.example` for full documentation of each variable.

## License
Proprietary — Zivara Jewellery. All rights reserved.
