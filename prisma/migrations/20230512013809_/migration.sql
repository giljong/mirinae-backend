-- CreateTable
CREATE TABLE `FeeChangeLog` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `oldFee` INTEGER NOT NULL,
    `newFee` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `hospitalId` VARCHAR(191) NOT NULL,
    `platformAdminId` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `FeeChangeLog` ADD CONSTRAINT `FeeChangeLog_hospitalId_fkey` FOREIGN KEY (`hospitalId`) REFERENCES `Hospital`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `FeeChangeLog` ADD CONSTRAINT `FeeChangeLog_platformAdminId_fkey` FOREIGN KEY (`platformAdminId`) REFERENCES `PlatformAdmin`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
