-- DropForeignKey
ALTER TABLE `packageadd` DROP FOREIGN KEY `PackageAdd_packageId_fkey`;

-- DropForeignKey
ALTER TABLE `packagebase` DROP FOREIGN KEY `PackageBase_packageId_fkey`;

-- DropForeignKey
ALTER TABLE `packageselect` DROP FOREIGN KEY `PackageSelect_packageId_fkey`;

-- AlterTable
ALTER TABLE `packageadd` MODIFY `packageId` INTEGER NULL;

-- AlterTable
ALTER TABLE `packagebase` MODIFY `packageId` INTEGER NULL;

-- AlterTable
ALTER TABLE `packageselect` MODIFY `packageId` INTEGER NULL;

-- CreateTable
CREATE TABLE `_CounselToPackageBase` (
    `A` INTEGER NOT NULL,
    `B` INTEGER NOT NULL,

    UNIQUE INDEX `_CounselToPackageBase_AB_unique`(`A`, `B`),
    INDEX `_CounselToPackageBase_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `PackageBase` ADD CONSTRAINT `PackageBase_packageId_fkey` FOREIGN KEY (`packageId`) REFERENCES `Package`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PackageSelect` ADD CONSTRAINT `PackageSelect_packageId_fkey` FOREIGN KEY (`packageId`) REFERENCES `Package`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PackageAdd` ADD CONSTRAINT `PackageAdd_packageId_fkey` FOREIGN KEY (`packageId`) REFERENCES `Package`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_CounselToPackageBase` ADD CONSTRAINT `_CounselToPackageBase_A_fkey` FOREIGN KEY (`A`) REFERENCES `Counsel`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_CounselToPackageBase` ADD CONSTRAINT `_CounselToPackageBase_B_fkey` FOREIGN KEY (`B`) REFERENCES `PackageBase`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
