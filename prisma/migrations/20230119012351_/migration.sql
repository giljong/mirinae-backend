-- DropForeignKey
ALTER TABLE `payment` DROP FOREIGN KEY `Payment_ownUserId_fkey`;

-- AlterTable
ALTER TABLE `payment` ADD COLUMN `reserverId` INTEGER NULL,
    MODIFY `ownUserId` VARCHAR(191) NULL;

-- AddForeignKey
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_ownUserId_fkey` FOREIGN KEY (`ownUserId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_reserverId_fkey` FOREIGN KEY (`reserverId`) REFERENCES `Reserver`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
