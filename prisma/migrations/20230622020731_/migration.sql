-- AlterTable
ALTER TABLE `gifticon` ADD COLUMN `refundedAmount` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `giftorder` ADD COLUMN `cancelledAmount` VARCHAR(191) NULL,
    ADD COLUMN `cancelledAt` DATETIME(3) NULL;
