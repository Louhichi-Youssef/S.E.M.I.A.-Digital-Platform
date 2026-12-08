ALTER TABLE "users" ADD COLUMN "cin" TEXT;
CREATE UNIQUE INDEX "users_cin_key" ON "users"("cin" );