-- AlterTable
ALTER TABLE `counsel` ADD COLUMN `eventId` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `Counsel` ADD CONSTRAINT `Counsel_eventId_fkey` FOREIGN KEY (`eventId`) REFERENCES `Event`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
