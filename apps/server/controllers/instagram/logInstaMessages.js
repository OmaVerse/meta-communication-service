const db = require("../../db2");

async function logInstaMessage({
  recipientId,
  senderId,
  messageType,
  messageText = null,
  mediaUrl = null,
  messageId = null,
  direction,
  status = "success",
  errorMessage = null
}) {
  try {
    const result = await db.insta_messages.create({
      data: {
        recipient_id: recipientId,
        sender_id: senderId,
        message_type: messageType,
        message_text: messageText,
        media_url: mediaUrl,
        message_id: messageId,
        direction,
        status,
        error_message: errorMessage,
      }
    });
    return result.id;
  } catch (err) {
    console.error("[Instagram Log Message Error]", err.message);
    return null;
  }
}

module.exports = logInstaMessage;
