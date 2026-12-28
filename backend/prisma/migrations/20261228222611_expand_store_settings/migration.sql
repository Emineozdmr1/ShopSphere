-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "isFeatured" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "StoreSettings" ADD COLUMN     "carrierName" TEXT,
ADD COLUMN     "estimatedDeliveryMaxDays" INTEGER NOT NULL DEFAULT 5,
ADD COLUMN     "estimatedDeliveryMinDays" INTEGER NOT NULL DEFAULT 2,
ADD COLUMN     "facebookUrl" TEXT,
ADD COLUMN     "instagramUrl" TEXT,
ADD COLUMN     "logoUrl" TEXT,
ADD COLUMN     "tiktokUrl" TEXT,
ADD COLUMN     "trackingUrlTemplate" TEXT;

-- CreateTable
CREATE TABLE "OrderSettings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "preparationTimeDays" INTEGER NOT NULL DEFAULT 1,
    "allowCancellation" BOOLEAN NOT NULL DEFAULT true,
    "cancellationWindowHours" INTEGER NOT NULL DEFAULT 2,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OrderSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AppearanceSettings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "announcementEnabled" BOOLEAN NOT NULL DEFAULT false,
    "announcementText" TEXT,
    "maintenanceMode" BOOLEAN NOT NULL DEFAULT false,
    "homeHeroTitle" TEXT,
    "homeHeroDescription" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AppearanceSettings_pkey" PRIMARY KEY ("id")
);
