/*
  Warnings:

  - You are about to drop the column `checkupSmallTypeId` on the `packageadd` table. All the data in the column will be lost.
  - You are about to drop the column `price` on the `packageadd` table. All the data in the column will be lost.
  - You are about to drop the column `checkupSmallTypeId` on the `packagebase` table. All the data in the column will be lost.
  - You are about to drop the column `checkupSmallTypeId` on the `packagechoice` table. All the data in the column will be lost.
  - You are about to drop the `_counseltopackageadd` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_counseltopackagebase` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_counseltopackagechoice` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `name` to the `PackageAdd` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `PackageBase` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `PackageChoice` table without a default value. This is not possible if the table is not empty.
  - Added the required column `requiredChoiceCount` to the `PackageChoice` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `_counseltopackageadd` DROP FOREIGN KEY `_CounselToPackageAdd_A_fkey`;

-- DropForeignKey
ALTER TABLE `_counseltopackageadd` DROP FOREIGN KEY `_CounselToPackageAdd_B_fkey`;

-- DropForeignKey
ALTER TABLE `_counseltopackagebase` DROP FOREIGN KEY `_CounselToPackageBase_A_fkey`;

-- DropForeignKey
ALTER TABLE `_counseltopackagebase` DROP FOREIGN KEY `_CounselToPackageBase_B_fkey`;

-- DropForeignKey
ALTER TABLE `_counseltopackagechoice` DROP FOREIGN KEY `_CounselToPackageChoice_A_fkey`;

-- DropForeignKey
ALTER TABLE `_counseltopackagechoice` DROP FOREIGN KEY `_CounselToPackageChoice_B_fkey`;

-- DropForeignKey
ALTER TABLE `packageadd` DROP FOREIGN KEY `PackageAdd_checkupSmallTypeId_fkey`;

-- DropForeignKey
ALTER TABLE `packagebase` DROP FOREIGN KEY `PackageBase_checkupSmallTypeId_fkey`;

-- DropForeignKey
ALTER TABLE `packagechoice` DROP FOREIGN KEY `PackageChoice_checkupSmallTypeId_fkey`;

-- AlterTable
ALTER TABLE `packageadd` DROP COLUMN `checkupSmallTypeId`,
    DROP COLUMN `price`,
    ADD COLUMN `name` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `packagebase` DROP COLUMN `checkupSmallTypeId`,
    ADD COLUMN `name` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `packagechoice` DROP COLUMN `checkupSmallTypeId`,
    ADD COLUMN `name` VARCHAR(191) NOT NULL,
    ADD COLUMN `requiredChoiceCount` INTEGER NOT NULL;

-- DropTable
DROP TABLE `_counseltopackageadd`;

-- DropTable
DROP TABLE `_counseltopackagebase`;

-- DropTable
DROP TABLE `_counseltopackagechoice`;

-- CreateTable
CREATE TABLE `PackageToCheckupSmallType` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `type` ENUM('BASE', 'CHOICE', 'ADD') NOT NULL,
    `price` VARCHAR(191) NULL,
    `packageBaseId` INTEGER NULL,
    `packageChoiceId` INTEGER NULL,
    `packageAddId` INTEGER NULL,
    `checkupSmallTypeId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_CounselToPackageToCheckupSmallType` (
    `A` INTEGER NOT NULL,
    `B` INTEGER NOT NULL,

    UNIQUE INDEX `_CounselToPackageToCheckupSmallType_AB_unique`(`A`, `B`),
    INDEX `_CounselToPackageToCheckupSmallType_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `PackageToCheckupSmallType` ADD CONSTRAINT `PackageToCheckupSmallType_packageBaseId_fkey` FOREIGN KEY (`packageBaseId`) REFERENCES `PackageBase`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PackageToCheckupSmallType` ADD CONSTRAINT `PackageToCheckupSmallType_packageChoiceId_fkey` FOREIGN KEY (`packageChoiceId`) REFERENCES `PackageChoice`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PackageToCheckupSmallType` ADD CONSTRAINT `PackageToCheckupSmallType_packageAddId_fkey` FOREIGN KEY (`packageAddId`) REFERENCES `PackageAdd`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PackageToCheckupSmallType` ADD CONSTRAINT `PackageToCheckupSmallType_checkupSmallTypeId_fkey` FOREIGN KEY (`checkupSmallTypeId`) REFERENCES `CheckupSmallType`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_CounselToPackageToCheckupSmallType` ADD CONSTRAINT `_CounselToPackageToCheckupSmallType_A_fkey` FOREIGN KEY (`A`) REFERENCES `Counsel`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_CounselToPackageToCheckupSmallType` ADD CONSTRAINT `_CounselToPackageToCheckupSmallType_B_fkey` FOREIGN KEY (`B`) REFERENCES `PackageToCheckupSmallType`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
