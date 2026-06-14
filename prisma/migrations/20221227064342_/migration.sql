-- AlterTable
ALTER TABLE `reserver` MODIFY `gender` ENUM('MALE', 'FEMALE') NULL,
    MODIFY `isDelete` BOOLEAN NULL DEFAULT false,
    MODIFY `isAgree` BOOLEAN NULL DEFAULT true;
