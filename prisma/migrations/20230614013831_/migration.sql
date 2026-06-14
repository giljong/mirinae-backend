-- CreateTable
CREATE TABLE `Corporation` (
    `id` VARCHAR(191) NOT NULL,
    `loginId` VARCHAR(191) NOT NULL,
    `corporateNumber` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `zip` VARCHAR(191) NULL,
    `address` VARCHAR(191) NULL,
    `addressDetail` VARCHAR(191) NULL,
    `representative` VARCHAR(191) NOT NULL,
    `representativePhone` VARCHAR(191) NOT NULL,
    `isDelete` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Corporation_loginId_key`(`loginId`),
    UNIQUE INDEX `Corporation_corporateNumber_key`(`corporateNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Gift` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `index` INTEGER NOT NULL DEFAULT 0,
    `name` VARCHAR(191) NOT NULL,
    `price` VARCHAR(191) NOT NULL,
    `minQuantity` INTEGER NOT NULL DEFAULT 1,
    `maxQuantity` INTEGER NULL,
    `viewCount` INTEGER NOT NULL DEFAULT 0,
    `saleCount` INTEGER NOT NULL DEFAULT 0,
    `info` TEXT NOT NULL,
    `isVisible` BOOLEAN NOT NULL DEFAULT true,
    `isDelete` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `GiftFile` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `isDelete` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `giftId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `GiftNotification` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(191) NOT NULL,
    `content` VARCHAR(191) NOT NULL,
    `isDelete` BOOLEAN NOT NULL DEFAULT false,
    `giftId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `GiftOrder` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(191) NOT NULL,
    `giftOrderKind` ENUM('INDIVIDUAL', 'CORPORATION') NOT NULL DEFAULT 'INDIVIDUAL',
    `paymentStatus` ENUM('WAIT', 'SUCCESS', 'FAILURE', 'CANCEL') NOT NULL DEFAULT 'WAIT',
    `refundStatus` ENUM('NONE', 'CANCEL_WAIT', 'CANCEL_SUCCESS', 'REFUND_WAIT', 'REFUND_SUCCESS') NOT NULL DEFAULT 'NONE',
    `isReceived` BOOLEAN NOT NULL DEFAULT false,
    `takerName` VARCHAR(191) NULL,
    `takerPhone` VARCHAR(191) NULL,
    `impUid` VARCHAR(191) NOT NULL,
    `merchantUid` VARCHAR(191) NOT NULL,
    `quantity` INTEGER NOT NULL,
    `cost` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `paidAt` DATETIME(3) NULL,
    `giverId` VARCHAR(191) NULL,
    `takerId` VARCHAR(191) NULL,
    `corporationId` VARCHAR(191) NULL,
    `giftId` INTEGER NOT NULL,

    UNIQUE INDEX `GiftOrder_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Gifticon` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(191) NOT NULL,
    `isUsed` BOOLEAN NOT NULL DEFAULT false,
    `refundStatus` ENUM('NONE', 'CANCEL_WAIT', 'CANCEL_SUCCESS', 'REFUND_WAIT', 'REFUND_SUCCESS') NOT NULL DEFAULT 'NONE',
    `cancellableDate` DATETIME(3) NOT NULL,
    `expiredAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `giftOrderId` INTEGER NOT NULL,
    `userId` VARCHAR(191) NULL,
    `paymentId` INTEGER NULL,

    UNIQUE INDEX `Gifticon_code_key`(`code`),
    UNIQUE INDEX `Gifticon_paymentId_key`(`paymentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `GiftFile` ADD CONSTRAINT `GiftFile_giftId_fkey` FOREIGN KEY (`giftId`) REFERENCES `Gift`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `GiftNotification` ADD CONSTRAINT `GiftNotification_giftId_fkey` FOREIGN KEY (`giftId`) REFERENCES `Gift`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `GiftOrder` ADD CONSTRAINT `GiftOrder_giverId_fkey` FOREIGN KEY (`giverId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `GiftOrder` ADD CONSTRAINT `GiftOrder_takerId_fkey` FOREIGN KEY (`takerId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `GiftOrder` ADD CONSTRAINT `GiftOrder_corporationId_fkey` FOREIGN KEY (`corporationId`) REFERENCES `Corporation`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `GiftOrder` ADD CONSTRAINT `GiftOrder_giftId_fkey` FOREIGN KEY (`giftId`) REFERENCES `Gift`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Gifticon` ADD CONSTRAINT `Gifticon_giftOrderId_fkey` FOREIGN KEY (`giftOrderId`) REFERENCES `GiftOrder`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Gifticon` ADD CONSTRAINT `Gifticon_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Gifticon` ADD CONSTRAINT `Gifticon_paymentId_fkey` FOREIGN KEY (`paymentId`) REFERENCES `Payment`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
