import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authenticate, requireAdmin } from '../middleware/authenticate.js';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';

export const devisRouter = Router();

const DevisCreateSchema = z.object({
  produitId: z.string().uuid(),
  message: z.string().min(10),
});

const DevisStatutSchema = z.object({
  statut: z.enum(['EN_ATTENTE', 'TRAITE', 'ACCEPTE', 'REFUSE']),
});

const DEVIS_INCLUDE = {
  client: { select: { id: true, nom: true, email: true, telephone: true, entreprise: true } },
  produit: {
    select: {
      id: true,
      reference: true,
      nom: true,
      categorie: true,
      prixVente: true,
      photos: true,
    },
  },
};

// POST /api/devis  (client only)
devisRouter.post(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    if (req.user!.role !== 'CLIENT') {
      throw new AppError('Only clients can create a devis.', 403);
    }

    const { produitId, message } = DevisCreateSchema.parse(req.body);

    // Find the client profile linked to this user
    const client = await prisma.client.findUnique({
      where: { userId: req.user!.id },
    });
    if (!client) throw new AppError('Client profile not found. Contact admin.', 404);

    // Verify product exists
    const produit = await prisma.produit.findUnique({ where: { id: produitId } });
    if (!produit) throw new AppError('Product not found.', 404);

    const devis = await prisma.devis.create({
      data: {
        clientId: client.id,
        produitId,
        message,
        statut: 'EN_ATTENTE',
      },
      include: DEVIS_INCLUDE,
    });

    res.status(201).json({ status: 'ok', data: devis });
  })
);

// GET /api/devis  (client sees own; admin sees all)
devisRouter.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt((req.query.page as string) ?? '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt((req.query.limit as string) ?? '20', 10)));
    const skip = (page - 1) * limit;

    let where: Record<string, unknown> = {};

    if (req.user!.role === 'CLIENT') {
      const client = await prisma.client.findUnique({ where: { userId: req.user!.id } });
      if (!client) throw new AppError('Client profile not found.', 404);
      where = { clientId: client.id };
    }

    // Admin: optional filter by statut
    const statut = req.query.statut as string | undefined;
    if (statut && req.user!.role === 'ADMIN') {
      where.statut = statut;
    }

    const [total, items] = await prisma.$transaction([
      prisma.devis.count({ where }),
      prisma.devis.findMany({
        where,
        include: DEVIS_INCLUDE,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    res.json({
      status: 'ok',
      data: items,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  })
);

// GET /api/devis/:id  (client sees own; admin sees any)
devisRouter.get(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const devis = await prisma.devis.findUnique({
      where: { id: req.params.id },
      include: DEVIS_INCLUDE,
    });
    if (!devis) throw new AppError('Devis not found.', 404);

    if (req.user!.role === 'CLIENT') {
      const client = await prisma.client.findUnique({ where: { userId: req.user!.id } });
      if (!client || devis.clientId !== client.id) {
        throw new AppError('Access denied.', 403);
      }
    }

    res.json({ status: 'ok', data: devis });
  })
);

// PATCH /api/devis/:id/statut  (admin only)
devisRouter.patch(
  '/:id/statut',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { statut } = DevisStatutSchema.parse(req.body);

    const devis = await prisma.devis.update({
      where: { id: req.params.id },
      data: { statut },
      include: DEVIS_INCLUDE,
    });

    res.json({ status: 'ok', data: devis });
  })
);
