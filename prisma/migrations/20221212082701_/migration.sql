-- AlterTable
ALTER TABLE `counsel` ADD COLUMN `discountPrice` VARCHAR(191) NULL,
    ADD COLUMN `isEvent` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `package` ADD COLUMN `discountPrice` VARCHAR(191) NULL,
    ADD COLUMN `eventId` INTEGER NULL,
    ADD COLUMN `isEvent` BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE `Event` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(191) NOT NULL,
    `content` TEXT NOT NULL,
    `thumbnail` VARCHAR(191) NOT NULL,
    `isDelete` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Package` ADD CONSTRAINT `Package_eventId_fkey` FOREIGN KEY (`eventId`) REFERENCES `Event`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
