/*
  Warnings:

  - The primary key for the `leave` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `leave` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "leave" DROP CONSTRAINT "leave_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
ADD CONSTRAINT "leave_pkey" PRIMARY KEY ("id");
