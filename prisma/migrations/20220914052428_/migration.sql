-- AlterTable
ALTER TABLE `hospital` ADD COLUMN `hospitalClassId` INTEGER NULL;

-- CreateTable
CREATE TABLE `HospitalClass` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Hospital` ADD CONSTRAINT `Hospital_hospitalClassId_fkey` FOREIGN KEY (`hospitalClassId`) REFERENCES `HospitalClass`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
