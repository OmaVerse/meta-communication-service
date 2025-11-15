-- CreateTable
CREATE TABLE "insta_messages" (
    "id" SERIAL NOT NULL,
    "recipientId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "messageType" TEXT NOT NULL,
    "messageText" TEXT,
    "mediaUrl" TEXT,
    "messageId" TEXT NOT NULL,
    "direction" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "insta_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "insta_comment" (
    "id" SERIAL NOT NULL,
    "commentId" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "parentId" TEXT,
    "senderId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "mentionedUser" TEXT,
    "likeCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "insta_comment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "insta_mention" (
    "id" SERIAL NOT NULL,
    "mentionId" TEXT NOT NULL,
    "storyId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "mentionedUser" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "insta_mention_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "facebook_messages" (
    "id" SERIAL NOT NULL,
    "sender_id" TEXT NOT NULL,
    "recipient_id" TEXT NOT NULL,
    "message_id" TEXT,
    "message_type" TEXT NOT NULL,
    "message_text" TEXT,
    "media_url" TEXT,
    "status" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "facebook_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "insta_messages_messageId_key" ON "insta_messages"("messageId");

-- CreateIndex
CREATE UNIQUE INDEX "insta_comment_commentId_key" ON "insta_comment"("commentId");

-- CreateIndex
CREATE UNIQUE INDEX "insta_mention_mentionId_key" ON "insta_mention"("mentionId");
