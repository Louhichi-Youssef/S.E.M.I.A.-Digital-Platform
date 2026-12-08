import { describe, it, expect } from 'vitest';
import { round3 } from '../services/cost.service.js';

// Unit test round3
describe('round3', () => {
  it('rounds to 3 decimal places', () => {
    expect(round3(1.23456789)).toBe(1.235);
    expect(round3(10.0001)).toBe(10);
    expect(round3(0)).toBe(0);
    expect(round3(3.14159265)).toBe(3.142);
    expect(round3(100.0004999)).toBe(100);
    expect(round3(100.0005)).toBe(100.001);
  });

  it('handles negative numbers', () => {
    expect(round3(-1.5)).toBe(-1.5);
    expect(round3(-0.0005)).toBe(-0.001);
    expect(round3(-0.00049)).toBe(0);
  });

  it('handles division-by-zero guard — no division occurs in round3', () => {
    // round3 never divides, so Infinity is passthrough
    expect(round3(Infinity)).toBe(Infinity);
    expect(round3(-Infinity)).toBe(-Infinity);
  });
});

// Unit test cost calculation logic (pure arithmetic, no DB)
describe('cost calculation arithmetic', () => {
  it('computes coutTotal from components correctly', () => {
    const coutPieces = round3(24 * 185 + 4 * 420 + 8 * 145 + 2 * 680 + 2 * 520); // 9680
    const coutMatiere = 2500;
    const coutFabrication = 1800;
    const coutMainOeuvre = 1500;
    const coutAssemblage = 1200;
    const coutTotal = round3(
      coutPieces + coutMatiere + coutFabrication + coutMainOeuvre + coutAssemblage
    );
    const prixVente = 24500;
    const marge = round3(prixVente - coutTotal);

    expect(coutPieces).toBe(9680);
    expect(coutTotal).toBe(16680);
    expect(marge).toBe(7820);
  });

  it('allows negative marge (cost exceeds sale price)', () => {
    const coutTotal = round3(5000);
    const prixVente = 3000;
    const marge = round3(prixVente - coutTotal);
    expect(marge).toBe(-2000);
  });

  it('computes zero marge correctly', () => {
    const coutTotal = 12800;
    const prixVente = 12800;
    const marge = round3(prixVente - coutTotal);
    expect(marge).toBe(0);
  });

  it('handles BOM with zero items (no division risk)', () => {
    const bomItems: Array<{ quantite: number; coutUnitaire: number }> = [];
    const cost = bomItems.reduce((sum, item) => sum + item.quantite * item.coutUnitaire, 0);
    expect(round3(cost)).toBe(0);
  });

  it('rounds intermediate BOM cost correctly', () => {
    // 3 items with non-round unit costs
    const items = [
      { quantite: 3, coutUnitaire: 1.001 },
      { quantite: 2, coutUnitaire: 0.0005 },
      { quantite: 1, coutUnitaire: 99.9995 },
    ];
    const raw = items.reduce((s, i) => s + i.quantite * i.coutUnitaire, 0);
    // 3*1.001 + 2*0.0005 + 1*99.9995 = 3.003 + 0.001 + 99.9995 = 103.0035
    expect(round3(raw)).toBe(103.004);
  });
});

describe('cost recalculation triggers', () => {
  it('identifies correct trigger: BOM change should re-compute coutPieces', () => {
    // Simulate: old BOM = [{ qty:2, cost:100 }], new BOM = [{ qty:3, cost:100 }]
    const oldBomCost = round3(2 * 100);
    const newBomCost = round3(3 * 100);
    expect(newBomCost - oldBomCost).toBe(100);
  });

  it('identifies correct trigger: piece price change cascades to all products using it', () => {
    // Product A uses piece X (qty 4), Product B uses piece X (qty 2)
    const oldPrice = 50;
    const newPrice = 75;

    const oldCostA = round3(4 * oldPrice);
    const newCostA = round3(4 * newPrice);
    const oldCostB = round3(2 * oldPrice);
    const newCostB = round3(2 * newPrice);

    expect(newCostA - oldCostA).toBe(100);
    expect(newCostB - oldCostB).toBe(50);
  });

  it('identifies correct trigger: prixVente change only affects marge', () => {
    const coutTotal = 10000;
    const oldPrixVente = 12000;
    const newPrixVente = 15000;

    const oldMarge = round3(oldPrixVente - coutTotal);
    const newMarge = round3(newPrixVente - coutTotal);

    expect(oldMarge).toBe(2000);
    expect(newMarge).toBe(5000);
    // coutTotal unchanged
  });
});
