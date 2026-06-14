-- AlterTable
ALTER TABLE `packageadd` ADD COLUMN `isDelete` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `packagebase` ADD COLUMN `isDelete` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `packagechoice` ADD COLUMN `isDelete` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `packagetocheckupsmalltype` ADD COLUMN `isDelete` BOOLEAN NOT NULL DEFAULT false;
