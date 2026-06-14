/*
  Warnings:

  - Added the required column `address` to the `Reserver` table without a default value. This is not possible if the table is not empty.
  - Added the required column `addressDetail` to the `Reserver` table without a default value. This is not possible if the table is not empty.
  - Added the required column `zip` to the `Reserver` table without a default value. This is not possible if the table is not empty.
  - Added the required column `checkupDate` to the `Review` table without a default value. This is not possible if the table is not empty.
  - Added the required column `hospitalId` to the `Review` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `reserver` ADD COLUMN `address` VARCHAR(191) NOT NULL,
    ADD COLUMN `addressDetail` VARCHAR(191) NOT NULL,
    ADD COLUMN `zip` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `review` ADD COLUMN `checkupDate` DATETIME(3) NOT NULL,
    ADD COLUMN `hospitalId` VARCHAR(191) NOT NULL;

-- AddForeignKey
ALTER TABLE `Review` ADD CONSTRAINT `Review_hospitalId_fkey` FOREIGN KEY (`hospitalId`) REFERENCES `Hospital`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
