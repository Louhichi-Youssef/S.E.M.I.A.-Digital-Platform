import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authenticate, requireAdmin } from '../middleware/authenticate.js';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';
import { recalculateCostForPiece } from '../services/cost.service.js';

export const piecesRouter = Router();

const PieceCreateSchema = z.object({
  nom: z.string().min(1),
  matiere: z.string().min(1),
  poidsUnitaire: z.number().positive(),
  coutUnitaire: z.number().nonnegative(),
});

const PieceUpdateSchema = PieceCreateSchema.partial();

// GET /api/pieces?search=&page=&limit=  (admin)
piecesRouter.get(
  '/',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt((req.query.page as string) ?? '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt((req.query.limit as string) ?? '20', 10)));
    const skip = (page - 1) * limit;
    const search = req.query.search as string | undefined;

    const where = search
      ? {
          OR: [
            { nom: { contains: search, mode: 'insensitive' as const } },
            { matiere: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};

    const [total, pieces] = await prisma.$transaction([
      prisma.piece.count({ where }),
      prisma.piece.findMany({
        where,
        skip,
        take: limit,
        orderBy: { nom: 'asc' },
      }),
    ]);

    res.json({
      status: 'ok',
      data: pieces,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  })
);

// GET /api/pieces/:id  (admin)
piecesRouter.get(
  '/:id',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const piece = await prisma.piece.findUnique({ where: { id: req.params.id } });
    if (!piece) throw new AppError('Piece not found.', 404);
    res.json({ status: 'ok', data: piece });
  })
);

// POST /api/pieces  (admin)
piecesRouter.post(
  '/',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const input = PieceCreateSchema.parse(req.body);
    const piece = await prisma.piece.create({ data: input });
    res.status(201).json({ status: 'ok', data: piece });
  })
);

// PUT /api/pieces/:id  (admin)
piecesRouter.put(
  '/:id',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const input = PieceUpdateSchema.parse(req.body);
    const priceChanged = input.coutUnitaire !== undefined;

    const piece = await prisma.piece.update({
      where: { id: req.params.id },
      data: input,
    });

    // If unit cost changed, recalculate all products using this piece
    if (priceChanged) {
      await recalculateCostForPiece(piece.id);
    }

    res.json({ status: 'ok', data: piece });
  })
);

// DELETE /api/pieces/:id  (admin)
piecesRouter.delete(
  '/:id',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    await prisma.piece.delete({ where: { id: req.params.id } });
    res.status(204).send();
  })
);
