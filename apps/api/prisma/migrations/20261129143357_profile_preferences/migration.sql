-- AlterTable
ALTER TABLE "user" ADD COLUMN     "base_currency" TEXT NOT NULL DEFAULT 'EUR',
ADD COLUMN     "locale" TEXT NOT NULL DEFAULT 'hr-HR';
