import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';

type PrismaTx = Prisma.TransactionClient;

/**
 * Round a number to 3 decimal places (TND precision).
 */
export function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/**
 * Compute the BOM pieces cost for a product within a transaction.
 * Returns 0 if there are no BOM items (division-by-zero is not possible here).
 */
async function computeBomCost(
  tx: PrismaTx,
  produitId: string
): Promise<number> {
  const bomItems = await tx.bOM.findMany({
    where: { produitId },
    include: { piece: { select: { coutUnitaire: true } } },
  });

  const cost = bomItems.reduce(
    (sum, item) => sum + item.quantite * item.piece.coutUnitaire,
    0
  );

  return round3(cost);
}

/**
 * Recalculate cost for one product and persist the result.
 * Must be called inside a Prisma transaction.
 *
 * - coutPieces is recomputed from BOM
 * - marge = prixVente - coutTotal
 * - All money values rounded to 3 decimals
 * - Division-by-zero: no division occurs; marge can be negative
 */
export async function recalculateCost(
  tx: PrismaTx,
  produitId: string
): Promise<void> {
  const produit = await tx.produit.findUnique({
    where: { id: produitId },
    select: { prixVente: true },
  });

  if (!produit) return; // product deleted mid-transaction, skip

  const coutPieces = await computeBomCost(tx, produitId);

  // Fetch existing cost record for the non-BOM fields
  const existing = await tx.coutProduit.findUnique({
    where: { produitId },
  });

  const coutMatiere = existing ? round3(existing.coutMatiere) : 0;
  const coutFabrication = existing ? round3(existing.coutFabrication) : 0;
  const coutMainOeuvre = existing ? round3(existing.coutMainOeuvre) : 0;
  const coutAssemblage = existing ? round3(existing.coutAssemblage) : 0;

  const coutTotal = round3(
    coutPieces + coutMatiere + coutFabrication + coutMainOeuvre + coutAssemblage
  );

  const marge = round3(produit.prixVente - coutTotal);

  await tx.coutProduit.upsert({
    where: { produitId },
    create: {
      produitId,
      coutPieces,
      coutMatiere,
      coutFabrication,
      coutMainOeuvre,
      coutAssemblage,
      coutTotal,
      marge,
    },
    update: {
      coutPieces,
      coutTotal,
      marge,
    },
  });
}

/**
 * Recalculate costs for ALL products that contain a specific piece in their BOM.
 * Used when a piece's coutUnitaire changes.
 */
export async function recalculateCostForPiece(pieceId: string): Promise<void> {
  // Find all products affected by this piece
  const affected = await prisma.bOM.findMany({
    where: { pieceId },
    select: { produitId: true },
    distinct: ['produitId'],
  });

  if (affected.length === 0) return;

  // Recalculate each affected product in a transaction
  await prisma.$transaction(async (tx) => {
    for (const { produitId } of affected) {
      await recalculateCost(tx, produitId);
    }
  });
}

/**
 * Update one CoutProduit cost field (e.g., coutFabrication) and recompute totals.
 * Used by the admin PATCH /api/produits/:id/couts endpoint.
 */
export async function updateCostField(
  produitId: string,
  fields: Partial<{
    coutMatiere: number;
    coutFabrication: number;
    coutMainOeuvre: number;
    coutAssemblage: number;
  }>
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    // First update the manual cost fields
    await tx.coutProduit.upsert({
      where: { produitId },
      create: {
        produitId,
        coutPieces: 0,
        coutMatiere: round3(fields.coutMatiere ?? 0),
        coutFabrication: round3(fields.coutFabrication ?? 0),
        coutMainOeuvre: round3(fields.coutMainOeuvre ?? 0),
        coutAssemblage: round3(fields.coutAssemblage ?? 0),
        coutTotal: 0,
        marge: 0,
      },
      update: {
        ...(fields.coutMatiere !== undefined && {
          coutMatiere: round3(fields.coutMatiere),
        }),
        ...(fields.coutFabrication !== undefined && {
          coutFabrication: round3(fields.coutFabrication),
        }),
        ...(fields.coutMainOeuvre !== undefined && {
          coutMainOeuvre: round3(fields.coutMainOeuvre),
        }),
        ...(fields.coutAssemblage !== undefined && {
          coutAssemblage: round3(fields.coutAssemblage),
        }),
      },
    });

    // Then recompute everything (including BOM pieces cost)
    await recalculateCost(tx, produitId);
  });
}
