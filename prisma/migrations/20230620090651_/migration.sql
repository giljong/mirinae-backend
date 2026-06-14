/*
  Warnings:

  - You are about to drop the column `cancellableDate` on the `gifticon` table. All the data in the column will be lost.
  - Added the required column `cancellableDate` to the `GiftOrder` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `gifticon` DROP COLUMN `cancellableDate`;

-- AlterTable
ALTER TABLE `giftorder` ADD COLUMN `cancellableDate` DATETIME(3) NOT NULL;
