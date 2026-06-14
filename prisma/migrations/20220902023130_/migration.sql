/*
  Warnings:

  - A unique constraint covering the columns `[ykiho]` on the table `Hospital` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `hospital` ADD COLUMN `ykiho` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Hospital_ykiho_key` ON `Hospital`(`ykiho`);
