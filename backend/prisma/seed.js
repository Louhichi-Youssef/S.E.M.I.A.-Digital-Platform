"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Starting SEMIA database seed process...');
    // Clean existing data
    await prisma.devis.deleteMany();
    await prisma.coutProduit.deleteMany();
    await prisma.bOM.deleteMany();
    await prisma.produit.deleteMany();
    await prisma.piece.deleteMany();
    await prisma.client.deleteMany();
    await prisma.user.deleteMany();
    // Create Users
    const adminPassword = await bcrypt.hash('AdminSemia2026!', 10);
    const clientPassword = await bcrypt.hash('ClientSemia2026!', 10);
    const adminUser = await prisma.user.create({
        data: {
            email: 'admin@semia.tn',
            nom: 'Direction Technique SEMIA',
            passwordHash: adminPassword,
            role: client_1.Role.ADMIN,
        },
    });
    const clientUser = await prisma.user.create({
        data: {
            email: 'contact@agri-sfax.tn',
            nom: 'Société Agricole du Sud (AGRI-SFAX)',
            passwordHash: clientPassword,
            role: client_1.Role.CLIENT,
        },
    });
    const clientProfile = await prisma.client.create({
        data: {
            userId: clientUser.id,
            nom: 'Mohamed Trabelsi',
            email: 'contact@agri-sfax.tn',
            telephone: '+216 74 288 901',
            entreprise: 'AGRI-SFAX SARL',
        },
    });
    console.log('✅ Created initial users and clients.');
    // Create Mechanical Parts (Pieces)
    const pieceDisque = await prisma.piece.create({
        data: {
            nom: 'Disque cranté en acier au bore 610mm',
            matiere: 'Acier au Bor 46MnB5 (Traité thermiquement)',
            poidsUnitaire: 14.5,
            coutUnitaire: 185.0, // TND
        },
    });
    const pieceChassisTubulaire = await prisma.piece.create({
        data: {
            nom: 'Poutre de châssis tubulaire 100x100x8',
            matiere: 'Acier de construction S355JR',
            poidsUnitaire: 85.0,
            coutUnitaire: 420.0,
        },
    });
    const pieceRoulement = await prisma.piece.create({
        data: {
            nom: 'Paliers monoblocs haute étanchéité ST491',
            matiere: 'Fonte ductile + Roulement à billes conique',
            poidsUnitaire: 6.2,
            coutUnitaire: 145.0,
        },
    });
    const pieceVerin = await prisma.piece.create({
        data: {
            nom: 'Vérin hydraulique double effet 80/40-300',
            matiere: 'Tige chromée / Corps acier ST52',
            poidsUnitaire: 18.0,
            coutUnitaire: 680.0,
        },
    });
    const piecePneu = await prisma.piece.create({
        data: {
            nom: 'Roue complète agricole 10.0/75-15.3 14PR',
            matiere: 'Caoutchouc renforcé + Jante acier',
            poidsUnitaire: 32.0,
            coutUnitaire: 520.0,
        },
    });
    const pieceCorpsCharrue = await prisma.piece.create({
        data: {
            nom: 'Corps de charrue hélicoïdal avec versoir',
            matiere: 'Acier Triplex anti-abrasion',
            poidsUnitaire: 42.0,
            coutUnitaire: 890.0,
        },
    });
    const pieceAlternateur = await prisma.piece.create({
        data: {
            nom: 'Alternateur triphasé Linz Electric 15 kVA',
            matiere: 'Cuivre / Aluminium',
            poidsUnitaire: 65.0,
            coutUnitaire: 2400.0,
        },
    });
    console.log('✅ Created mechanical parts catalogue.');
    // Create Flagship SEMIA Machines (Produits)
    // Product 1: Offset Auto-Porteur
    const produitOffset = await prisma.produit.create({
        data: {
            reference: 'SEM-OAP-24D',
            nom: 'Offset Auto-Porteur 24 Disques',
            categorie: 'Matériel de travail du sol',
            description: 'Le pulvériseur à disques Offset Auto-Porteur SEMIA est conçu pour les travaux de préparation du sol intensifs dans des conditions difficiles. Équipé d’un système de transport hydraulique auto-porteur, il assure un passage rapide de la position de travail à la position de transport.',
            dimensions: '4200 x 2400 x 1350 mm',
            poids: 1850.0,
            matiere: 'Acier haute résistance S355JR / Acier au Bor',
            prixVente: 24500.0, // TND
            photos: [
                'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?q=80&w=1000&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1000&auto=format&fit=crop',
            ],
            fichiersTechniques: [
                'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            ],
            version: 'v2.1',
        },
    });
    // Product 2: Charrue à disques
    const produitCharrue = await prisma.produit.create({
        data: {
            reference: 'SEM-CHD-04C',
            nom: 'Charrue à Disques Suspendue 4 Corps',
            categorie: 'Matériel de labour',
            description: 'Charrue à disques suspendue de précision destinée au retournement et à l’aération des sols rocailleux et secs. Offre un dégagement élevé sous bâti évitant les bourrages.',
            dimensions: '2800 x 1600 x 1400 mm',
            poids: 780.0,
            matiere: 'Acier Triplex / Acier S355',
            prixVente: 12800.0, // TND
            photos: [
                'https://images.unsplash.com/photo-1589923188900-85dae523342b?q=80&w=1000&auto=format&fit=crop',
            ],
            fichiersTechniques: [
                'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            ],
            version: 'v1.5',
        },
    });
    // Product 3: Générateur HAYA
    const produitGenerateur = await prisma.produit.create({
        data: {
            reference: 'SEM-GEN-15K',
            nom: 'Générateur Agricole HAYA 15 KVA',
            categorie: 'Équipements industriels & énergie',
            description: 'Groupe électrogène sur prise de force (PTO) spécialement adapté aux exploitations agricoles pour alimenter les systèmes d’irrigation et stations de pompage.',
            dimensions: '1100 x 850 x 1050 mm',
            poids: 240.0,
            matiere: 'Châssis acier mécanosoudé + Carter de protection',
            prixVente: 8900.0, // TND
            photos: [
                'https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1000&auto=format&fit=crop',
            ],
            fichiersTechniques: [
                'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            ],
            version: 'v1.0',
        },
    });
    console.log('✅ Created machines catalogue.');
    // Create Bill of Materials (BOM) for Product 1 (Offset Auto-Porteur)
    const bomOffsetItems = [
        { pieceId: pieceDisque.id, quantite: 24 },
        { pieceId: pieceChassisTubulaire.id, quantite: 4 },
        { pieceId: pieceRoulement.id, quantite: 8 },
        { pieceId: pieceVerin.id, quantite: 2 },
        { pieceId: piecePneu.id, quantite: 2 },
    ];
    for (const item of bomOffsetItems) {
        await prisma.bOM.create({
            data: {
                produitId: produitOffset.id,
                pieceId: item.pieceId,
                quantite: item.quantite,
            },
        });
    }
    // BOM for Product 2 (Charrue)
    const bomCharrueItems = [
        { pieceId: pieceCorpsCharrue.id, quantite: 4 },
        { pieceId: pieceChassisTubulaire.id, quantite: 2 },
        { pieceId: pieceRoulement.id, quantite: 4 },
    ];
    for (const item of bomCharrueItems) {
        await prisma.bOM.create({
            data: {
                produitId: produitCharrue.id,
                pieceId: item.pieceId,
                quantite: item.quantite,
            },
        });
    }
    // BOM for Product 3 (Generateur)
    const bomGenerateurItems = [
        { pieceId: pieceAlternateur.id, quantite: 1 },
        { pieceId: pieceChassisTubulaire.id, quantite: 1 },
    ];
    for (const item of bomGenerateurItems) {
        await prisma.bOM.create({
            data: {
                produitId: produitGenerateur.id,
                pieceId: item.pieceId,
                quantite: item.quantite,
            },
        });
    }
    console.log('✅ Created Bill of Materials (BOM) linkages.');
    // Calculate & Set Product Costs (CoutProduit)
    // Offset Auto-Porteur Cost:
    // BOM pieces cost: (24*185) + (4*420) + (8*145) + (2*680) + (2*520) = 4440 + 1680 + 1160 + 1360 + 1040 = 9680 TND
    const coutPiecesOffset = 9680.0;
    const coutMatiereOffset = 2500.0;
    const coutFabricationOffset = 1800.0;
    const coutMainOeuvreOffset = 1500.0;
    const coutAssemblageOffset = 1200.0;
    const coutTotalOffset = coutPiecesOffset +
        coutMatiereOffset +
        coutFabricationOffset +
        coutMainOeuvreOffset +
        coutAssemblageOffset; // 16,680 TND
    const margeOffset = produitOffset.prixVente - coutTotalOffset; // 24,500 - 16,680 = 7,820 TND (31.9% margin)
    await prisma.coutProduit.create({
        data: {
            produitId: produitOffset.id,
            coutPieces: coutPiecesOffset,
            coutMatiere: coutMatiereOffset,
            coutFabrication: coutFabricationOffset,
            coutMainOeuvre: coutMainOeuvreOffset,
            coutAssemblage: coutAssemblageOffset,
            coutTotal: coutTotalOffset,
            marge: margeOffset,
        },
    });
    // Charrue Cost:
    // BOM pieces cost: (4*890) + (2*420) + (4*145) = 3560 + 840 + 580 = 4980 TND
    const coutPiecesCharrue = 4980.0;
    const coutMatiereCharrue = 1200.0;
    const coutFabricationCharrue = 950.0;
    const coutMainOeuvreCharrue = 800.0;
    const coutAssemblageCharrue = 600.0;
    const coutTotalCharrue = coutPiecesCharrue +
        coutMatiereCharrue +
        coutFabricationCharrue +
        coutMainOeuvreCharrue +
        coutAssemblageCharrue; // 8,530 TND
    const margeCharrue = produitCharrue.prixVente - coutTotalCharrue; // 12,800 - 8,530 = 4,270 TND
    await prisma.coutProduit.create({
        data: {
            produitId: produitCharrue.id,
            coutPieces: coutPiecesCharrue,
            coutMatiere: coutMatiereCharrue,
            coutFabrication: coutFabricationCharrue,
            coutMainOeuvre: coutMainOeuvreCharrue,
            coutAssemblage: coutAssemblageCharrue,
            coutTotal: coutTotalCharrue,
            marge: margeCharrue,
        },
    });
    // Generateur Cost:
    // BOM pieces: 2400 + 420 = 2820 TND
    const coutPiecesGenerateur = 2820.0;
    const coutMatiereGenerateur = 500.0;
    const coutFabricationGenerateur = 600.0;
    const coutMainOeuvreGenerateur = 500.0;
    const coutAssemblageGenerateur = 400.0;
    const coutTotalGenerateur = coutPiecesGenerateur +
        coutMatiereGenerateur +
        coutFabricationGenerateur +
        coutMainOeuvreGenerateur +
        coutAssemblageGenerateur; // 4,820 TND
    const margeGenerateur = produitGenerateur.prixVente - coutTotalGenerateur; // 8,900 - 4,820 = 4,080 TND
    await prisma.coutProduit.create({
        data: {
            produitId: produitGenerateur.id,
            coutPieces: coutPiecesGenerateur,
            coutMatiere: coutMatiereGenerateur,
            coutFabrication: coutFabricationGenerateur,
            coutMainOeuvre: coutMainOeuvreGenerateur,
            coutAssemblage: coutAssemblageGenerateur,
            coutTotal: coutTotalGenerateur,
            marge: margeGenerateur,
        },
    });
    console.log('✅ Created cost breakdowns and margins.');
    // Create sample Devis (Quote request)
    await prisma.devis.create({
        data: {
            clientId: clientProfile.id,
            produitId: produitOffset.id,
            message: 'Bonjour SEMIA, nous souhaiterions obtenir un devis proforma pour 2 unités du modèle Offset Auto-Porteur 24 Disques avec livraison sur notre domaine agricole à Regueb, Sidi Bouzid.',
            statut: client_1.DevisStatut.EN_ATTENTE,
        },
    });
    console.log('✅ Seed complete successfully!');
}
main()
    .then(async () => {
    await prisma.$disconnect();
})
    .catch(async (e) => {
    console.error('❌ Seed failed:', e);
    await prisma.$disconnect();
    process.exit(1);
});
