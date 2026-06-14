-- AlterTable
ALTER TABLE `banner` ADD COLUMN `mobileImage` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `event` ADD COLUMN `bannerImage` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `promotion` ADD COLUMN `bannerImage` VARCHAR(191) NULL;
