/*
  Warnings:

  - You are about to drop the `_counseltopackageselect` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `packageselect` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `_counseltopackageselect` DROP FOREIGN KEY `_CounselToPackageSelect_A_fkey`;

-- DropForeignKey
ALTER TABLE `_counseltopackageselect` DROP FOREIGN KEY `_CounselToPackageSelect_B_fkey`;

-- DropForeignKey
ALTER TABLE `packageselect` DROP FOREIGN KEY `PackageSelect_checkupSmallTypeId_fkey`;

-- DropForeignKey
ALTER TABLE `packageselect` DROP FOREIGN KEY `PackageSelect_packageId_fkey`;

-- DropTable
DROP TABLE `_counseltopackageselect`;

-- DropTable
DROP TABLE `packageselect`;

-- CreateTable
CREATE TABLE `PackageChoice` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `packageId` INTEGER NULL,
    `checkupSmallTypeId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_CounselToPackageChoice` (
    `A` INTEGER NOT NULL,
    `B` INTEGER NOT NULL,

    UNIQUE INDEX `_CounselToPackageChoice_AB_unique`(`A`, `B`),
    INDEX `_CounselToPackageChoice_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `PackageChoice` ADD CONSTRAINT `PackageChoice_packageId_fkey` FOREIGN KEY (`packageId`) REFERENCES `Package`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PackageChoice` ADD CONSTRAINT `PackageChoice_checkupSmallTypeId_fkey` FOREIGN KEY (`checkupSmallTypeId`) REFERENCES `CheckupSmallType`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_CounselToPackageChoice` ADD CONSTRAINT `_CounselToPackageChoice_A_fkey` FOREIGN KEY (`A`) REFERENCES `Counsel`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_CounselToPackageChoice` ADD CONSTRAINT `_CounselToPackageChoice_B_fkey` FOREIGN KEY (`B`) REFERENCES `PackageChoice`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
