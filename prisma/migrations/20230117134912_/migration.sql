-- AlterTable
ALTER TABLE `policy` ADD COLUMN `policyCategoryId2` INTEGER NULL;

-- CreateTable
CREATE TABLE `PolicyPosition` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `kind` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `PolicyPosition_kind_key`(`kind`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_PolicyCategoryToPolicyPosition` (
    `A` INTEGER NOT NULL,
    `B` INTEGER NOT NULL,

    UNIQUE INDEX `_PolicyCategoryToPolicyPosition_AB_unique`(`A`, `B`),
    INDEX `_PolicyCategoryToPolicyPosition_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `_PolicyCategoryToPolicyPosition` ADD CONSTRAINT `_PolicyCategoryToPolicyPosition_A_fkey` FOREIGN KEY (`A`) REFERENCES `PolicyCategory`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_PolicyCategoryToPolicyPosition` ADD CONSTRAINT `_PolicyCategoryToPolicyPosition_B_fkey` FOREIGN KEY (`B`) REFERENCES `PolicyPosition`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
