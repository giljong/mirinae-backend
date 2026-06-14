/*
  Warnings:

  - A unique constraint covering the columns `[phone]` on the table `Reserver` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[email]` on the table `Reserver` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX `Reserver_phone_key` ON `Reserver`(`phone`);

-- CreateIndex
CREATE UNIQUE INDEX `Reserver_email_key` ON `Reserver`(`email`);
