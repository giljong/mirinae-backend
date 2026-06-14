-- AlterTable
ALTER TABLE `package` MODIFY `paymentType` ENUM('ONSITE', 'ADVANCE', 'DEFER') NOT NULL DEFAULT 'ONSITE';

-- AlterTable
ALTER TABLE `payment` MODIFY `packagePaymentType` ENUM('ONSITE', 'ADVANCE', 'DEFER') NOT NULL;
