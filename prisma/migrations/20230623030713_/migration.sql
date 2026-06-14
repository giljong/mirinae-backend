/*
  Warnings:

  - A unique constraint covering the columns `[paymentId]` on the table `Gifticon` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `gifticon` ADD COLUMN `paymentId` INTEGER NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Gifticon_paymentId_key` ON `Gifticon`(`paymentId`);

-- AddForeignKey
ALTER TABLE `Gifticon` ADD CONSTRAINT `Gifticon_paymentId_fkey` FOREIGN KEY (`paymentId`) REFERENCES `Payment`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
