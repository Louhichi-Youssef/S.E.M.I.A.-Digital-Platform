-- CreateEnum
CREATE TYPE "TypeClient" AS ENUM ('PARTICULIER', 'AGRICULTEUR', 'ENTREPRISE');

-- CreateEnum
CREATE TYPE "CommandeStatut" AS ENUM ('EN_ATTENTE', 'CONFIRMEE', 'EN_PRODUCTION', 'PRETE', 'LIVREE', 'ANNULEE');

-- AlterTable: add client profile columns (nullable first so existing rows can be backfilled)
ALTER TABLE "clients"
ADD COLUMN "adresse" TEXT,
ADD COLUMN "gouvernorat" TEXT,
ADD COLUMN "matricule_fiscale" TEXT,
ADD COLUMN "type_client" "TypeClient",
ADD COLUMN "ville" TEXT;

UPDATE "clients"
SET
  "adresse" = COALESCE("adresse", 'Adresse à compléter'),
  "ville" = COALESCE("ville", 'Sfax'),
  "gouvernorat" = COALESCE("gouvernorat", 'Sfax'),
  "type_client" = CASE
    WHEN "entreprise" IS NOT NULL AND BTRIM("entreprise") <> '' THEN 'ENTREPRISE'::"TypeClient"
    ELSE 'PARTICULIER'::"TypeClient"
  END;

ALTER TABLE "clients"
ALTER COLUMN "adresse" SET NOT NULL,
ALTER COLUMN "ville" SET NOT NULL,
ALTER COLUMN "gouvernorat" SET NOT NULL,
ALTER COLUMN "type_client" SET NOT NULL;

-- CreateTable
CREATE TABLE "commandes" (
    "id" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "client_id" TEXT NOT NULL,
    "devis_id" TEXT,
    "statut" "CommandeStatut" NOT NULL DEFAULT 'EN_ATTENTE',
    "adresse_livraison" TEXT NOT NULL,
    "ville_livraison" TEXT NOT NULL,
    "gouvernorat_livraison" TEXT NOT NULL,
    "notes" TEXT,
    "date_souhaitee" TIMESTAMP(3),
    "total_ht" DECIMAL(14,3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "commandes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "commande_items" (
    "id" TEXT NOT NULL,
    "commande_id" TEXT NOT NULL,
    "produit_id" TEXT NOT NULL,
    "quantite" INTEGER NOT NULL,
    "prix_unitaire" DECIMAL(14,3) NOT NULL,
    "total_ligne" DECIMAL(14,3) NOT NULL,

    CONSTRAINT "commande_items_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "commande_items_quantite_positive" CHECK ("quantite" >= 1)
);

-- CreateIndex
CREATE UNIQUE INDEX "commandes_numero_key" ON "commandes"("numero");

-- CreateIndex
CREATE UNIQUE INDEX "commandes_devis_id_key" ON "commandes"("devis_id");

-- AddForeignKey
ALTER TABLE "commandes" ADD CONSTRAINT "commandes_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commandes" ADD CONSTRAINT "commandes_devis_id_fkey" FOREIGN KEY ("devis_id") REFERENCES "devis"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commande_items" ADD CONSTRAINT "commande_items_commande_id_fkey" FOREIGN KEY ("commande_id") REFERENCES "commandes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commande_items" ADD CONSTRAINT "commande_items_produit_id_fkey" FOREIGN KEY ("produit_id") REFERENCES "produits"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
