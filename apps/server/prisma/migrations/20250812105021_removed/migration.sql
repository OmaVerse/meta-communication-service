/*
  Warnings:

  - You are about to drop the column `QRC` on the `all_call_info` table. All the data in the column will be lost.
  - You are about to drop the column `reason` on the `all_call_info` table. All the data in the column will be lost.
  - You are about to drop the column `QRC` on the `call_request` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "all_call_info" DROP COLUMN "QRC",
DROP COLUMN "reason";

-- AlterTable
ALTER TABLE "call_request" DROP COLUMN "QRC";
