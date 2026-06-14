-- AlterTable
ALTER TABLE `enterprise` ADD COLUMN `isDelete` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `personalinfo` MODIFY `gender` ENUM('MALE', 'FEMALE') NULL;
