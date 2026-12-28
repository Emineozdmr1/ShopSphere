-- CreateEnum
CREATE TYPE "TargetAudience" AS ENUM ('WOMEN', 'MEN', 'UNISEX');

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "targetAudience" "TargetAudience" NOT NULL DEFAULT 'UNISEX';
