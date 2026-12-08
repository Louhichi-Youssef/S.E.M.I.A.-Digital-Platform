import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authenticate, requireAdmin } from '../middleware/authenticate.js';
import { prisma } from '../lib/prisma.js';

export const dashboardRouter = Router();

// GET /api/dashboard/stats  (admin only)
dashboardRouter.get(
  '/stats',
  authenticate,
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const [
      totalProduits,
      totalPieces,
      totalClients,
      totalDevis,
      devisByStatut,
      topProduits,
      coutBreakdown,
    ] = await prisma.$transaction([
      prisma.produit.count(),
      prisma.piece.count(),
      prisma.client.count(),
      prisma.devis.count(),
      // Devis by statut
      prisma.devis.groupBy({
        by: ['statut'],
        _count: { statut: true },
        orderBy: { statut: 'asc' },
      }),
      // Top 5 most-requested products
      prisma.devis.groupBy({
        by: ['produitId'],
        _count: { produitId: true },
        orderBy: { _count: { produitId: 'desc' } },
        take: 5,
      }),
      // Cost breakdown totals
      prisma.coutProduit.aggregate({
        _sum: {
          coutMatiere: true,
          coutPieces: true,
          coutFabrication: true,
          coutMainOeuvre: true,
          coutAssemblage: true,
          coutTotal: true,
          marge: true,
        },
      }),
    ]);

    // Enrich top products with names
    const topProduitsEnriched = await Promise.all(
      (topProduits as Array<{ produitId: string; _count: { produitId: number } }>).map(async (tp) => {
        const produit = await prisma.produit.findUnique({
          where: { id: tp.produitId },
          select: { id: true, reference: true, nom: true, categorie: true },
        });
        return {
          produit,
          devisCount: tp._count?.produitId ?? 0,
        };
      })
    );

    res.json({
      status: 'ok',
      data: {
        totals: {
          produits: totalProduits,
          pieces: totalPieces,
          clients: totalClients,
          devis: totalDevis,
        },
        devisByStatut: (devisByStatut as Array<{ statut: any; _count: { statut: number } }>).map((d) => ({
          statut: d.statut,
          count: d._count?.statut ?? 0,
        })),
        topProduits: topProduitsEnriched,
        coutBreakdown: {
          coutMatiere: coutBreakdown._sum.coutMatiere ?? 0,
          coutPieces: coutBreakdown._sum.coutPieces ?? 0,
          coutFabrication: coutBreakdown._sum.coutFabrication ?? 0,
          coutMainOeuvre: coutBreakdown._sum.coutMainOeuvre ?? 0,
          coutAssemblage: coutBreakdown._sum.coutAssemblage ?? 0,
          coutTotal: coutBreakdown._sum.coutTotal ?? 0,
          margeTotal: coutBreakdown._sum.marge ?? 0,
        },
      },
    });
  })
);
