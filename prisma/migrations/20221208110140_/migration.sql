-- DropForeignKey
ALTER TABLE `counsel` DROP FOREIGN KEY `Counsel_userId_fkey`;

-- AlterTable
ALTER TABLE `counsel` MODIFY `userId` VARCHAR(191) NULL;

-- AddForeignKey
ALTER TABLE `Counsel` ADD CONSTRAINT `Counsel_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
