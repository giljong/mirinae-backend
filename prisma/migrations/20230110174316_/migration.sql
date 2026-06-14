/*
  Warnings:

  - You are about to drop the column `packageId` on the `counseltopayment` table. All the data in the column will be lost.
  - Added the required column `paymentId` to the `CounselToPayment` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `counseltopayment` DROP COLUMN `packageId`,
    ADD COLUMN `paymentId` INTEGER NOT NULL;
