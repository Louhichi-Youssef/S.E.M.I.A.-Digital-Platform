# S.E.M.I.A.-Digital-Platform

AI-powered Industrial Management Platform integrating ERP, Business Intelligence, BOM Management, and Digital Catalogue for **SEMIA** (Société d'Équipements et de Machinisme Industriel & Agricole — Z.I. Agareb, Sfax, Tunisia).

## Structure

- `frontend/` — React + TypeScript + Vite + Tailwind CSS client & admin application
- `backend/` — Node.js + Express + Prisma + PostgreSQL REST API & AI Agent service
- `docker-compose.yml` — PostgreSQL database setup

## Setup

1. Copy environment templates:
   - `.env.example` → `.env`
   - `backend/.env.example` → `backend/.env`
   - `frontend/.env.example` → `frontend/.env.local`
2. Install dependencies and start services from `backend/` and `frontend/`.
