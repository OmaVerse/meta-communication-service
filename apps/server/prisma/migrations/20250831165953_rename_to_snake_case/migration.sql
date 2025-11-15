/*
  Warnings:

  - You are about to drop the column `commentId` on the `insta_comment` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `insta_comment` table. All the data in the column will be lost.
  - You are about to drop the column `likeCount` on the `insta_comment` table. All the data in the column will be lost.
  - You are about to drop the column `mediaId` on the `insta_comment` table. All the data in the column will be lost.
  - You are about to drop the column `mentionedUser` on the `insta_comment` table. All the data in the column will be lost.
  - You are about to drop the column `parentId` on the `insta_comment` table. All the data in the column will be lost.
  - You are about to drop the column `senderId` on the `insta_comment` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `insta_comment` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `insta_mention` table. All the data in the column will be lost.
  - You are about to drop the column `mentionId` on the `insta_mention` table. All the data in the column will be lost.
  - You are about to drop the column `mentionedUser` on the `insta_mention` table. All the data in the column will be lost.
  - You are about to drop the column `senderId` on the `insta_mention` table. All the data in the column will be lost.
  - You are about to drop the column `storyId` on the `insta_mention` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `insta_mention` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `insta_messages` table. All the data in the column will be lost.
  - You are about to drop the column `errorMessage` on the `insta_messages` table. All the data in the column will be lost.
  - You are about to drop the column `mediaUrl` on the `insta_messages` table. All the data in the column will be lost.
  - You are about to drop the column `messageId` on the `insta_messages` table. All the data in the column will be lost.
  - You are about to drop the column `messageText` on the `insta_messages` table. All the data in the column will be lost.
  - You are about to drop the column `messageType` on the `insta_messages` table. All the data in the column will be lost.
  - You are about to drop the column `recipientId` on the `insta_messages` table. All the data in the column will be lost.
  - You are about to drop the column `senderId` on the `insta_messages` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `insta_messages` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[comment_id]` on the table `insta_comment` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[mention_id]` on the table `insta_mention` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[message_id]` on the table `insta_messages` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `comment_id` to the `insta_comment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `media_id` to the `insta_comment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sender_id` to the `insta_comment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `insta_comment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `mention_id` to the `insta_mention` table without a default value. This is not possible if the table is not empty.
  - Added the required column `mentioned_user` to the `insta_mention` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sender_id` to the `insta_mention` table without a default value. This is not possible if the table is not empty.
  - Added the required column `story_id` to the `insta_mention` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `insta_mention` table without a default value. This is not possible if the table is not empty.
  - Added the required column `message_id` to the `insta_messages` table without a default value. This is not possible if the table is not empty.
  - Added the required column `message_type` to the `insta_messages` table without a default value. This is not possible if the table is not empty.
  - Added the required column `recipient_id` to the `insta_messages` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sender_id` to the `insta_messages` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `insta_messages` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "insta_comment_commentId_key";

-- DropIndex
DROP INDEX "insta_mention_mentionId_key";

-- DropIndex
DROP INDEX "insta_messages_messageId_key";

-- AlterTable
ALTER TABLE "insta_comment" DROP COLUMN "commentId",
DROP COLUMN "createdAt",
DROP COLUMN "likeCount",
DROP COLUMN "mediaId",
DROP COLUMN "mentionedUser",
DROP COLUMN "parentId",
DROP COLUMN "senderId",
DROP COLUMN "updatedAt",
ADD COLUMN     "comment_id" TEXT NOT NULL,
ADD COLUMN     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "like_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "media_id" TEXT NOT NULL,
ADD COLUMN     "mentioned_user" TEXT,
ADD COLUMN     "parent_id" TEXT,
ADD COLUMN     "sender_id" TEXT NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMPTZ(6) NOT NULL;

-- AlterTable
ALTER TABLE "insta_mention" DROP COLUMN "createdAt",
DROP COLUMN "mentionId",
DROP COLUMN "mentionedUser",
DROP COLUMN "senderId",
DROP COLUMN "storyId",
DROP COLUMN "updatedAt",
ADD COLUMN     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "mention_id" TEXT NOT NULL,
ADD COLUMN     "mentioned_user" TEXT NOT NULL,
ADD COLUMN     "sender_id" TEXT NOT NULL,
ADD COLUMN     "story_id" TEXT NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMPTZ(6) NOT NULL;

-- AlterTable
ALTER TABLE "insta_messages" DROP COLUMN "createdAt",
DROP COLUMN "errorMessage",
DROP COLUMN "mediaUrl",
DROP COLUMN "messageId",
DROP COLUMN "messageText",
DROP COLUMN "messageType",
DROP COLUMN "recipientId",
DROP COLUMN "senderId",
DROP COLUMN "updatedAt",
ADD COLUMN     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "error_message" TEXT,
ADD COLUMN     "media_url" TEXT,
ADD COLUMN     "message_id" TEXT NOT NULL,
ADD COLUMN     "message_text" TEXT,
ADD COLUMN     "message_type" TEXT NOT NULL,
ADD COLUMN     "recipient_id" TEXT NOT NULL,
ADD COLUMN     "sender_id" TEXT NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMPTZ(6) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "insta_comment_comment_id_key" ON "insta_comment"("comment_id");

-- CreateIndex
CREATE UNIQUE INDEX "insta_mention_mention_id_key" ON "insta_mention"("mention_id");

-- CreateIndex
CREATE UNIQUE INDEX "insta_messages_message_id_key" ON "insta_messages"("message_id");
