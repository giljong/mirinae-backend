/*
  Warnings:

  - A unique constraint covering the columns `[code]` on the table `Enterprise` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[corporateNumber]` on the table `Enterprise` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `enterprise` MODIFY `zip` VARCHAR(191) NULL,
    MODIFY `address` VARCHAR(191) NULL,
    MODIFY `addressDetail` VARCHAR(191) NULL,
    MODIFY `phone` VARCHAR(191) NULL,
    MODIFY `representative` VARCHAR(191) NULL,
    MODIFY `managerName` VARCHAR(191) NULL,
    MODIFY `managerPhone` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Enterprise_code_key` ON `Enterprise`(`code`);

-- CreateIndex
CREATE UNIQUE INDEX `Enterprise_corporateNumber_key` ON `Enterprise`(`corporateNumber`);
