/*
  Warnings:

  - You are about to drop the column `requiredSelectCount` on the `package` table. All the data in the column will be lost.
  - Added the required column `requiredChoiceCount` to the `Package` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `package` DROP COLUMN `requiredSelectCount`,
    ADD COLUMN `requiredChoiceCount` INTEGER NOT NULL;
