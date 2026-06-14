-- DropForeignKey
ALTER TABLE `hospitalimage` DROP FOREIGN KEY `HospitalImage_hospitalId_fkey`;

-- AlterTable
ALTER TABLE `hospitalimage` MODIFY `hospitalId` VARCHAR(191) NULL;

-- AddForeignKey
ALTER TABLE `HospitalImage` ADD CONSTRAINT `HospitalImage_hospitalId_fkey` FOREIGN KEY (`hospitalId`) REFERENCES `Hospital`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
