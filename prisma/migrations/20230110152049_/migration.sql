-- DropForeignKey
ALTER TABLE `payment` DROP FOREIGN KEY `Payment_counselId_fkey`;

-- AlterTable
ALTER TABLE `payment` MODIFY `counselId` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_counselId_fkey` FOREIGN KEY (`counselId`) REFERENCES `Counsel`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
