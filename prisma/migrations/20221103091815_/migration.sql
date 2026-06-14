-- DropIndex
DROP INDEX `ClinicType_name_key` ON `clinictype`;

-- AlterTable
ALTER TABLE `clinictype` ADD COLUMN `index` INTEGER NULL;
