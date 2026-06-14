-- DropIndex
DROP INDEX `User_email_key` ON `user`;

-- DropIndex
DROP INDEX `User_impUid_key` ON `user`;

-- AlterTable
ALTER TABLE `user` ADD COLUMN `deletedAt` DATETIME(3) NULL,
    MODIFY `impUid` VARCHAR(191) NOT NULL DEFAULT '';
