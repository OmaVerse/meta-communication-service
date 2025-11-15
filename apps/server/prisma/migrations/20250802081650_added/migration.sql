/*
  Warnings:

  - The `status` column on the `interakt_users` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "StartedBy" AS ENUM ('USER', 'AGENT');

-- AlterTable
ALTER TABLE "interakt_users" DROP COLUMN "status",
ADD COLUMN     "status" "ChatStatus";

-- AlterTable
ALTER TABLE "messages" ADD COLUMN     "session_id" UUID;

-- CreateTable
CREATE TABLE "chat_sessions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_phone_number" TEXT NOT NULL,
    "whatsapp_number" TEXT NOT NULL,
    "agent_id" TEXT,
    "start_time" TIMESTAMPTZ(6) NOT NULL,
    "start_date" DATE NOT NULL,
    "closed_time" TIMESTAMPTZ(6),
    "closed_date" DATE,
    "status" "ChatStatus" NOT NULL DEFAULT 'OPEN',
    "rating" INTEGER,
    "remarks" TEXT,
    "started_by" "StartedBy",
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chat_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "chat_sessions_user_phone_number_whatsapp_number_idx" ON "chat_sessions"("user_phone_number", "whatsapp_number");

-- CreateIndex
CREATE INDEX "chat_sessions_start_time_idx" ON "chat_sessions"("start_time");

-- CreateIndex
CREATE INDEX "chat_sessions_start_date_idx" ON "chat_sessions"("start_date");

-- CreateIndex
CREATE INDEX "chat_sessions_status_idx" ON "chat_sessions"("status");

-- CreateIndex
CREATE INDEX "chat_sessions_agent_id_idx" ON "chat_sessions"("agent_id");

-- CreateIndex
CREATE INDEX "messages_session_id_idx" ON "messages"("session_id");

-- AddForeignKey
ALTER TABLE "chat_sessions" ADD CONSTRAINT "chat_sessions_user_phone_number_fkey" FOREIGN KEY ("user_phone_number") REFERENCES "interakt_users"("phone_number") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "messages" ADD CONSTRAINT "messages_phone_number_fkey" FOREIGN KEY ("phone_number") REFERENCES "interakt_users"("phone_number") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "messages" ADD CONSTRAINT "messages_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "chat_sessions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
