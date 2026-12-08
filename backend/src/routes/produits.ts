import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authenticate } from '../middleware/authenticate.js';
import { requireAdmin } from '../middleware/authenticate.js';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';
import { recalculateCost, updateCostField, round3 } from '../services/cost.service.js';

export const produitsRouter = Router();

// ---------- Public DTO (no bom, coutProduit, marge) ----------
const PUBLIC_SELECT = {
  id: true,
  reference: true,
  nom: true,
  categorie: true,
  description: true,
  dimensions: true,
  poids: true,
  matiere: true,
  prixVente: true,
  photos: true,
  fichiersTechniques: true,
  version: true,
  createdAt: true,
  updatedAt: true,
};

// Validation schemas
const ProduitCreateSchema = z.object({
  reference: z.string().min(1),
  nom: z.string().min(1),
  categorie: z.string().min(1),
  description: z.string().min(1),
  dimensions: z.string().optional(),
  poids: z.number().positive().optional(),
  matiere: z.string().optional(),
  prixVente: z.number().nonnegative(),
  photos: z.array(z.string().url()).optional().default([]),
  fichiersTechniques: z.array(z.string().url()).optional().default([]),
  version: z.string().optional().default('v1.0'),
});

const ProduitUpdateSchema = ProduitCreateSchema.partial();

const CoutUpdateSchema = z.object({
  coutMatiere: z.number().nonnegative().optional(),
  coutFabrication: z.number().nonnegative().optional(),
  coutMainOeuvre: z.number().nonnegative().optional(),
  coutAssemblage: z.number().nonnegative().optional(),
});

// ===== PUBLIC ROUTES =====

// GET /api/produits?categorie=&search=&page=&limit=
produitsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt((req.query.page as string) ?? '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt((req.query.limit as string) ?? '12', 10)));
    const skip = (page - 1) * limit;
    const categorie = req.query.categorie as string | undefined;
    const search = req.query.search as string | undefined;

    const where: Record<string, unknown> = {};
    if (categorie) where.categorie = categorie;
    if (search) {
      where.OR = [
        { nom: { contains: search, mode: 'insensitive' } },
        { reference: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, produits] = await prisma.$transaction([
      prisma.produit.count({ where }),
      prisma.produit.findMany({
        where,
        select: PUBLIC_SELECT,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    res.json({
      status: 'ok',
      data: produits,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  })
);

// GET /api/produits/categories
produitsRouter.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const result = await prisma.produit.groupBy({
      by: ['categorie'],
      _count: { categorie: true },
      orderBy: { categorie: 'asc' },
    });

    res.json({
      status: 'ok',
      data: result.map((r) => ({ categorie: r.categorie, count: r._count.categorie })),
    });
  })
);

// GET /api/produits/:id  (public)
produitsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const produit = await prisma.produit.findUnique({
      where: { id: req.params.id },
      select: PUBLIC_SELECT,
    });
    if (!produit) throw new AppError('Product not found.', 404);
    res.json({ status: 'ok', data: produit });
  })
);

// ===== ADMIN ROUTES =====

// POST /api/produits  (admin)
produitsRouter.post(
  '/',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const input = ProduitCreateSchema.parse(req.body);

    const result = await prisma.$transaction(async (tx) => {
      const produit = await tx.produit.create({ data: input });

      // Auto-create CoutProduit with zeros
      await tx.coutProduit.create({
        data: {
          produitId: produit.id,
          coutPieces: 0,
          coutMatiere: 0,
          coutFabrication: 0,
          coutMainOeuvre: 0,
          coutAssemblage: 0,
          coutTotal: 0,
          marge: round3(produit.prixVente), // marge = prixVente - 0
        },
      });

      return produit;
    });

    res.status(201).json({ status: 'ok', data: result });
  })
);

// PUT /api/produits/:id  (admin)
produitsRouter.put(
  '/:id',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const input = ProduitUpdateSchema.parse(req.body);

    const updated = await prisma.$transaction(async (tx) => {
      const produit = await tx.produit.update({
        where: { id: req.params.id },
        data: input,
        select: PUBLIC_SELECT,
      });

      // If prixVente changed, recalculate marge
      if (input.prixVente !== undefined) {
        await recalculateCost(tx, produit.id);
      }

      return produit;
    });

    res.json({ status: 'ok', data: updated });
  })
);

// DELETE /api/produits/:id  (admin)
produitsRouter.delete(
  '/:id',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    await prisma.produit.delete({ where: { id: req.params.id } });
    res.status(204).send();
  })
);

// GET /api/produits/:id/couts  (admin)
produitsRouter.get(
  '/:id/couts',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const cout = await prisma.coutProduit.findUnique({
      where: { produitId: req.params.id },
    });
    if (!cout) throw new AppError('Cost record not found.', 404);
    res.json({ status: 'ok', data: cout });
  })
);

// PATCH /api/produits/:id/couts  (admin)
produitsRouter.patch(
  '/:id/couts',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const fields = CoutUpdateSchema.parse(req.body);
    await updateCostField(req.params.id, fields);
    const cout = await prisma.coutProduit.findUnique({
      where: { produitId: req.params.id },
    });
    res.json({ status: 'ok', data: cout });
  })
);
