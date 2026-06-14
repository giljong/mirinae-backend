/*
  Warnings:

  - You are about to drop the column `isUsed` on the `gifticon` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `gifticon` DROP COLUMN `isUsed`,
    ADD COLUMN `usedAt` DATETIME(3) NULL;
