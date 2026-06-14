-- AlterTable
ALTER TABLE `checkupmediumtype` ADD COLUMN `checkupLargeTypeId` INTEGER NULL;

-- CreateTable
CREATE TABLE `CheckupLargeType` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `index` INTEGER NULL,
    `name` VARCHAR(191) NOT NULL,
    `isDelete` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `CheckupMediumType` ADD CONSTRAINT `CheckupMediumType_checkupLargeTypeId_fkey` FOREIGN KEY (`checkupLargeTypeId`) REFERENCES `CheckupLargeType`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
