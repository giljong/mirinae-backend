/*
  Warnings:

  - You are about to drop the column `checkupLargeTypeId` on the `checkupmediumtype` table. All the data in the column will be lost.
  - You are about to drop the `checkuplargetype` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `checkupmediumtype` DROP FOREIGN KEY `CheckupMediumType_checkupLargeTypeId_fkey`;

-- AlterTable
ALTER TABLE `checkupmediumtype` DROP COLUMN `checkupLargeTypeId`;

-- DropTable
DROP TABLE `checkuplargetype`;
