# SEMIA Backend API

Express.js + Prisma + TypeScript REST API for the SEMIA agricultural equipment management platform.

## Tech Stack

- **Runtime**: Node.js 20+
- **Framework**: Express 4
- **ORM**: Prisma 5 + PostgreSQL
- **Auth**: JWT (jsonwebtoken) + bcrypt
- **Validation**: Zod
- **Security**: helmet, cors, express-rate-limit
- **Tests**: Vitest + supertest

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `DATABASE_URL` | PostgreSQL connection string | (required) |
| `JWT_SECRET` | JWT signing secret | (required) |
| `JWT_EXPIRES_IN` | JWT token TTL | `7d` |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:5173` |

## Quick Start

```bash
npm install
npm run prisma:generate
npm run dev
```

## Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start with hot reload (tsx watch) |
| `npm run build` | Compile TypeScript to dist/ |
| `npm start` | Run compiled dist/server.js |
| `npm test` | Run Vitest test suite |
| `npm run prisma:seed` | Seed the database |

## Endpoints

### Health

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | None | DB status + uptime |

### Authentication

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | None | Register (User + Client in one tx) |
| POST | `/api/auth/login` | None | Login, returns JWT |
| GET | `/api/auth/me` | Bearer | Current user profile |

### Products (Produits)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/produits` | None | List with filters + pagination |
| GET | `/api/produits/categories` | None | Category list with counts |
| GET | `/api/produits/:id` | None | Product detail (public DTO) |
| POST | `/api/produits` | Admin | Create product + auto CoutProduit |
| PUT | `/api/produits/:id` | Admin | Update product (recalcs marge if prixVente changes) |
| DELETE | `/api/produits/:id` | Admin | Delete product |
| GET | `/api/produits/:id/couts` | Admin | Full cost breakdown |
| PATCH | `/api/produits/:id/couts` | Admin | Update cost fields (triggers recalc) |

### Parts (Pieces)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/pieces` | Admin | List with search + pagination |
| GET | `/api/pieces/:id` | Admin | Single piece |
| POST | `/api/pieces` | Admin | Create piece |
| PUT | `/api/pieces/:id` | Admin | Update (recalcs all products if coutUnitaire changes) |
| DELETE | `/api/pieces/:id` | Admin | Delete piece |

### Bill of Materials (BOM)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/bom/:produitId` | Admin | BOM items for a product |
| POST | `/api/bom/:produitId` | Admin | Add piece to BOM (triggers recalc) |
| PUT | `/api/bom/:produitId/:pieceId` | Admin | Update quantity (triggers recalc) |
| DELETE | `/api/bom/:produitId/:pieceId` | Admin | Remove piece from BOM (triggers recalc) |
| POST | `/api/bom/:produitId/import` | Admin | Replace entire BOM from JSON array (triggers recalc) |

### Quotes (Devis)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/devis` | Client | Create quote request |
| GET | `/api/devis` | Bearer | List (client: own only; admin: all) |
| GET | `/api/devis/:id` | Bearer | Detail (ownership enforced for clients) |
| PATCH | `/api/devis/:id/statut` | Admin | Update status |

### Dashboard

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/dashboard/stats` | Admin | Totals, devis by statut, top products, cost breakdown |

## Dashboard Stats Response Shape

```json
{
  "status": "ok",
  "data": {
    "totals": {
      "produits": 3,
      "pieces": 7,
      "clients": 1,
      "devis": 1
    },
    "devisByStatut": [
      { "statut": "EN_ATTENTE", "count": 1 }
    ],
    "topProduits": [
      {
        "produit": { "id": "...", "reference": "SEM-OAP-24D", "nom": "...", "categorie": "..." },
        "devisCount": 1
      }
    ],
    "coutBreakdown": {
      "coutMatiere": 4200.0,
      "coutPieces": 17480.0,
      "coutFabrication": 3350.0,
      "coutMainOeuvre": 2800.0,
      "coutAssemblage": 2200.0,
      "coutTotal": 30030.0,
      "margeTotal": 16170.0
    }
  }
}
```

## Public Product DTO

The public product endpoints (`GET /api/produits`, `GET /api/produits/:id`) **never** expose:
- `bom` / `bomItems`
- `coutProduit` / any cost field
- `marge`

## Security Notes

- Auth routes are rate-limited: 20 req / 15 min window
- helmet sets secure HTTP headers
- CORS is restricted to `CORS_ORIGIN`
- JWT verified on every protected route; user fetched from DB on every request
- Role-based: `ADMIN` and `CLIENT` (from Prisma `Role` enum)
- Clients can only read their own devis
- Cost / BOM / Pieces endpoints are admin-only

## Cost Engine

`src/services/cost.service.ts` implements the recalculation engine:

| Trigger | Action |
|---|---|
| BOM item added/updated/deleted | Recompute `coutPieces` for that product |
| BOM import (replace) | Recompute `coutPieces` for that product |
| `coutUnitaire` of a Piece updated | Recompute all products using that piece |
| Admin PATCHes `/api/produits/:id/couts` | Update manual cost fields + recompute total |
| `prixVente` updated on a product | Recompute `marge` |

**Rules:**
- All money rounded to 3 decimal places (TND)
- No division occurs; negative `marge` is valid
- All cost updates run inside Prisma transactions
