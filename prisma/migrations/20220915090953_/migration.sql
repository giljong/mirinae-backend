/*
  Warnings:

  - A unique constraint covering the columns `[code]` on the table `EnterpriseCode` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `counsel` ADD COLUMN `enterpriseCodeId` INTEGER NULL;

-- CreateIndex
CREATE UNIQUE INDEX `EnterpriseCode_code_key` ON `EnterpriseCode`(`code`);

-- AddForeignKey
ALTER TABLE `Counsel` ADD CONSTRAINT `Counsel_enterpriseCodeId_fkey` FOREIGN KEY (`enterpriseCodeId`) REFERENCES `EnterpriseCode`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
