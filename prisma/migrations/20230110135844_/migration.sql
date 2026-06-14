-- AlterTable
ALTER TABLE `counsel` ADD COLUMN `paymentId` INTEGER NULL;

-- CreateTable
CREATE TABLE `Payment` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `amount` VARCHAR(191) NOT NULL,
    `impUid` VARCHAR(191) NULL,
    `merchantUid` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `paymentStatus` ENUM('WAIT', 'SUCCESS', 'FAILURE', 'CANCEL') NOT NULL DEFAULT 'WAIT',
    `packagePaymentType` ENUM('ONSITE', 'ADVANCE') NOT NULL,
    `ownUserId` VARCHAR(191) NOT NULL,
    `counselId` INTEGER NOT NULL,

    UNIQUE INDEX `Payment_counselId_key`(`counselId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_ownUserId_fkey` FOREIGN KEY (`ownUserId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_counselId_fkey` FOREIGN KEY (`counselId`) REFERENCES `Counsel`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
