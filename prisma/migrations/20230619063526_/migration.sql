/*
  Warnings:

  - You are about to drop the column `paymentId` on the `gifticon` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE `gifticon` DROP FOREIGN KEY `Gifticon_paymentId_fkey`;

-- AlterTable
ALTER TABLE `gifticon` DROP COLUMN `paymentId`;
