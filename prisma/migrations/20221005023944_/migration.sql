-- AlterTable
ALTER TABLE `clinicdevice` ADD COLUMN `isDelete` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `clinictype` ADD COLUMN `isDelete` BOOLEAN NOT NULL DEFAULT false;
