import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authenticate, requireAdmin } from '../middleware/authenticate.js';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';
import { recalculateCost } from '../services/cost.service.js';

export const bomRouter = Router();

const BomItemSchema = z.object({
  pieceId: z.string().uuid(),
  quantite: z.number().positive(),
});

const BomUpdateSchema = z.object({
  quantite: z.number().positive(),
});

const BomCsvRowSchema = z.object({
  pieceId: z.string().uuid(),
  quantite: z.coerce.number().positive(),
});

// GET /api/bom/:produitId  (admin)
bomRouter.get(
  '/:produitId',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const items = await prisma.bOM.findMany({
      where: { produitId: req.params.produitId },
      include: {
        piece: true,
      },
      orderBy: { piece: { nom: 'asc' } },
    });
    res.json({ status: 'ok', data: items });
  })
);

// POST /api/bom/:produitId  (admin) — add a piece to BOM
bomRouter.post(
  '/:produitId',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { pieceId, quantite } = BomItemSchema.parse(req.body);
    const produitId = req.params.produitId;

    const item = await prisma.$transaction(async (tx) => {
      const bomItem = await tx.bOM.create({
        data: { produitId, pieceId, quantite },
        include: { piece: true },
      });
      await recalculateCost(tx, produitId);
      return bomItem;
    });

    res.status(201).json({ status: 'ok', data: item });
  })
);

// PUT /api/bom/:produitId/:pieceId  (admin) — update quantity
bomRouter.put(
  '/:produitId/:pieceId',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { quantite } = BomUpdateSchema.parse(req.body);
    const { produitId, pieceId } = req.params;

    const existing = await prisma.bOM.findUnique({
      where: { produitId_pieceId: { produitId, pieceId } },
    });
    if (!existing) throw new AppError('BOM entry not found.', 404);

    const item = await prisma.$transaction(async (tx) => {
      const updated = await tx.bOM.update({
        where: { produitId_pieceId: { produitId, pieceId } },
        data: { quantite },
        include: { piece: true },
      });
      await recalculateCost(tx, produitId);
      return updated;
    });

    res.json({ status: 'ok', data: item });
  })
);

// DELETE /api/bom/:produitId/:pieceId  (admin) — remove piece from BOM
bomRouter.delete(
  '/:produitId/:pieceId',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { produitId, pieceId } = req.params;

    const existing = await prisma.bOM.findUnique({
      where: { produitId_pieceId: { produitId, pieceId } },
    });
    if (!existing) throw new AppError('BOM entry not found.', 404);

    await prisma.$transaction(async (tx) => {
      await tx.bOM.delete({
        where: { produitId_pieceId: { produitId, pieceId } },
      });
      await recalculateCost(tx, produitId);
    });

    res.status(204).send();
  })
);

// POST /api/bom/:produitId/import  (admin) — CSV import
// Expected CSV body (application/json): array of { pieceId, quantite }
// For simplicity, accepts JSON array (full replacement)
bomRouter.post(
  '/:produitId/import',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const produitId = req.params.produitId;
    const rows = z.array(BomCsvRowSchema).min(1).parse(req.body);

    const result = await prisma.$transaction(async (tx) => {
      // Delete existing BOM for this product
      await tx.bOM.deleteMany({ where: { produitId } });

      // Insert all rows
      const created = await Promise.all(
        rows.map((row) =>
          tx.bOM.create({
            data: { produitId, pieceId: row.pieceId, quantite: row.quantite },
            include: { piece: true },
          })
        )
      );

      await recalculateCost(tx, produitId);
      return created;
    });

    res.status(201).json({ status: 'ok', data: result, count: result.length });
  })
);
