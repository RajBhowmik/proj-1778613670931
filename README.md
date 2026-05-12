# Pickcraft

AI-powered marketplace that curates personalized product feeds from independent, sustainable, and niche brands.

## Features

- **Smart Pick Engine** — AI-powered product recommendations based on your taste profile
- **Craft Collections** — Organize products into themed collections
- **Price Radar** — Set target prices and get notified when products drop
- **Social Shelf** — Share product shelves publicly and discover through others
- **One-Tap Reorder** — Reorder past orders instantly at current prices

## Tech Stack

- **Backend:** Node.js, Express, Prisma, PostgreSQL
- **Frontend:** React, Vite, Tailwind CSS, Framer Motion
- **AI:** Anthropic Claude (Smart Pick Engine)
- **Design:** Glassmorphic Aurora mood — frosted glass over animated gradient mesh

## Quick Start

### Prerequisites

- Docker and Docker Compose installed
- An Anthropic API key (optional — recommendations fall back to top-rated products)

### One-command setup

1. Copy environment file: cp .env.example .env
2. Edit .env with your secrets (JWT_SECRET, POSTGRES_PASSWORD, optionally ANTHROPIC_API_KEY)
3. Start everything: docker compose up --build

The app will be available at http://localhost:3001

### Seed data

After the containers are running, seed the database with sample products:

    docker compose exec app sh -c "cd backend && node seed.js"

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/auth/register | No | Register |
| POST | /api/auth/login | No | Login |
| GET | /api/auth/me | Yes | Current user |
| GET | /api/products | No | List products |
| GET | /api/products/:id | No | Product detail |
| GET | /api/brands | No | List brands |
| GET | /api/categories | No | List categories |
| POST | /api/smart-pick | Yes | AI recommendations |
| GET/POST | /api/collections | Yes | CRUD collections |
| GET/POST/DELETE | /api/price-alerts | Yes | Price alerts |
| GET/POST | /api/orders | Yes | Orders |
| POST | /api/orders/:id/reorder | Yes | One-tap reorder |
| GET/POST | /api/shelves | Mixed | Social shelves |
| GET | /api/health | No | Health check |

## License

MIT