/*
  Warnings:

  - Added the required column `enterpriseId` to the `EnterpriseAdmin` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `counsel` ADD COLUMN `latestCounselStatusType` ENUM('WAIT', 'STAY', 'TRANSFER_COMPLETE', 'CANCEL', 'FIX_RESERVATION', 'CANCEL_RESERVATION', 'CHECKUP_COMPLETE') NOT NULL DEFAULT 'WAIT';

-- AlterTable
ALTER TABLE `enterpriseadmin` ADD COLUMN `enterpriseId` VARCHAR(191) NOT NULL;

-- AddForeignKey
ALTER TABLE `EnterpriseAdmin` ADD CONSTRAINT `EnterpriseAdmin_enterpriseId_fkey` FOREIGN KEY (`enterpriseId`) REFERENCES `Enterprise`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
