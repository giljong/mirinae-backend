-- DropForeignKey
ALTER TABLE `payment` DROP FOREIGN KEY `Payment_counselId_fkey`;

-- CreateTable
CREATE TABLE `CounselToPayment` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `counselId` INTEGER NOT NULL,
    `packageId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
