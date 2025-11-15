/*
  Warnings:

  - You are about to drop the `Group` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `GroupAgent` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "GroupAgent" DROP CONSTRAINT "GroupAgent_agent_id_fkey";

-- DropForeignKey
ALTER TABLE "GroupAgent" DROP CONSTRAINT "GroupAgent_group_id_fkey";

-- DropTable
DROP TABLE "Group";

-- DropTable
DROP TABLE "GroupAgent";

-- CreateTable
CREATE TABLE "groups" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "description" TEXT,
    "exotel_number" VARCHAR(20),
    "whatsapp_number" VARCHAR(20),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "group_agent" (
    "id" SERIAL NOT NULL,
    "group_id" UUID NOT NULL,
    "agent_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "group_agent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "group_agent_group_id_agent_id_key" ON "group_agent"("group_id", "agent_id");

-- AddForeignKey
ALTER TABLE "group_agent" ADD CONSTRAINT "group_agent_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "group_agent" ADD CONSTRAINT "group_agent_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "agents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
