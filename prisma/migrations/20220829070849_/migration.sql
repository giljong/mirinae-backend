/*
  Warnings:

  - You are about to drop the column `healthInfoId` on the `healthinfoimage` table. All the data in the column will be lost.
  - You are about to drop the column `noticeId` on the `noticeimage` table. All the data in the column will be lost.
  - Added the required column `thumbnail` to the `HealthInfo` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `healthinfoimage` DROP FOREIGN KEY `HealthInfoImage_healthInfoId_fkey`;

-- DropForeignKey
ALTER TABLE `noticeimage` DROP FOREIGN KEY `NoticeImage_noticeId_fkey`;

-- AlterTable
ALTER TABLE `healthinfo` ADD COLUMN `thumbnail` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `healthinfoimage` DROP COLUMN `healthInfoId`;

-- AlterTable
ALTER TABLE `noticeimage` DROP COLUMN `noticeId`;
