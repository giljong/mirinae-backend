/*
  Warnings:

  - A unique constraint covering the columns `[code]` on the table `Package` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX `Package_code_key` ON `Package`(`code`);
