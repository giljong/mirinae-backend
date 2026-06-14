-- CreateTable
CREATE TABLE `_EnterpriseToPackage` (
    `A` VARCHAR(191) NOT NULL,
    `B` INTEGER NOT NULL,

    UNIQUE INDEX `_EnterpriseToPackage_AB_unique`(`A`, `B`),
    INDEX `_EnterpriseToPackage_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `_EnterpriseToPackage` ADD CONSTRAINT `_EnterpriseToPackage_A_fkey` FOREIGN KEY (`A`) REFERENCES `Enterprise`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_EnterpriseToPackage` ADD CONSTRAINT `_EnterpriseToPackage_B_fkey` FOREIGN KEY (`B`) REFERENCES `Package`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
