-- AlterTable
ALTER TABLE `user` ADD COLUMN `withdrawalCategoryId` INTEGER NULL;

-- CreateTable
CREATE TABLE `WithdrawalCategory` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `reason` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_withdrawalCategoryId_fkey` FOREIGN KEY (`withdrawalCategoryId`) REFERENCES `WithdrawalCategory`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
