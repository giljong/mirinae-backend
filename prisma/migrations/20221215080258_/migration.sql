-- AlterTable
ALTER TABLE `counsel` ADD COLUMN `platformAdminId` VARCHAR(191) NULL;

-- AddForeignKey
ALTER TABLE `Counsel` ADD CONSTRAINT `Counsel_platformAdminId_fkey` FOREIGN KEY (`platformAdminId`) REFERENCES `PlatformAdmin`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
