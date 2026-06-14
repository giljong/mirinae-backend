-- CreateTable
CREATE TABLE `_CounselToPackageSelect` (
    `A` INTEGER NOT NULL,
    `B` INTEGER NOT NULL,

    UNIQUE INDEX `_CounselToPackageSelect_AB_unique`(`A`, `B`),
    INDEX `_CounselToPackageSelect_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_CounselToPackageAdd` (
    `A` INTEGER NOT NULL,
    `B` INTEGER NOT NULL,

    UNIQUE INDEX `_CounselToPackageAdd_AB_unique`(`A`, `B`),
    INDEX `_CounselToPackageAdd_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `_CounselToPackageSelect` ADD CONSTRAINT `_CounselToPackageSelect_A_fkey` FOREIGN KEY (`A`) REFERENCES `Counsel`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_CounselToPackageSelect` ADD CONSTRAINT `_CounselToPackageSelect_B_fkey` FOREIGN KEY (`B`) REFERENCES `PackageSelect`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_CounselToPackageAdd` ADD CONSTRAINT `_CounselToPackageAdd_A_fkey` FOREIGN KEY (`A`) REFERENCES `Counsel`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_CounselToPackageAdd` ADD CONSTRAINT `_CounselToPackageAdd_B_fkey` FOREIGN KEY (`B`) REFERENCES `PackageAdd`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
