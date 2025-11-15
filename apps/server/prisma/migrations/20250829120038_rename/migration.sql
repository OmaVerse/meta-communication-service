/*
  Warnings:

  - You are about to drop the column `agentId` on the `leave` table. All the data in the column will be lost.
  - Added the required column `agent_id` to the `leave` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "leave" DROP CONSTRAINT "leave_agentId_fkey";

-- AlterTable
ALTER TABLE "leave" DROP COLUMN "agentId",
ADD COLUMN     "agent_id" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "leave" ADD CONSTRAINT "leave_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "agents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
