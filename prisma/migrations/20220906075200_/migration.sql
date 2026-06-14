-- AlterTable
ALTER TABLE `checkuplargetype` ADD COLUMN `isDelete` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `checkupmediumtype` ADD COLUMN `isDelete` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `checkupsmalltype` ADD COLUMN `isDelete` BOOLEAN NOT NULL DEFAULT false;
