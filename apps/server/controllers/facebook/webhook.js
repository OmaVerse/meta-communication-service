require("dotenv").config();
const db = require("../../db2");

const VERIFY_TOKEN = process.env.FB_WEBHOOK_VERIFY_TOKEN;

const verifyWebhook = (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode && token) {
    if (mode === "subscribe" && token === VERIFY_TOKEN) {
      console.log("Facebook Webhook verified");
      res.status(200).send(challenge);
    } else {
      res.sendStatus(403);
    }
  }
};

function extractMessageData(message) {
  let messageType = "unknown";
  let messageText = null;
  let mediaUrl = null;

  if (message.text) {
    messageType = "text";
    messageText = message.text;
  } else if (message.attachments && message.attachments.length > 0) {
    const attachment = message.attachments[0];
    messageType = attachment.type; // image, audio, video, file
    mediaUrl = attachment.payload?.url || null;
  }

  return { messageType, messageText, mediaUrl };
}

const handleWebhookEvent = async (req, res) => {
  try {
    const body = req.body;

    if (body.object === "page") {
      for (let entry of body.entry) {
        if (entry.messaging) {
          for (let event of entry.messaging) {
            if (event.message) {
              const senderId = event.sender.id;
              const recipientId = event.recipient.id;
              const messageId = event.message.mid || event.message.id || null;

              const { messageType, messageText, mediaUrl } = extractMessageData(
                event.message
              );

              console.log(`Incoming ${messageType} from ${senderId}`);

              const insertQuery = `
                INSERT INTO facebook_messages 
                (sender_id, recipient_id, message_id, message_type, message_text, media_url, status, created_at, updated_at) 
                VALUES (?, ?, ?, ?, ?, ?, 'received', NOW(), NOW())
              `;

              await db.query(insertQuery, [
                senderId,
                recipientId,
                messageId,
                messageType,
                messageText,
                mediaUrl,
              ]);
            }
          }
        }
      }
      res.status(200).send("EVENT_RECEIVED");
    } else {
      res.sendStatus(404);
    }
  } catch (err) {
    console.error("Facebook Webhook Error:", err);
    res.sendStatus(500);
  }
};

module.exports = { verifyWebhook, handleWebhookEvent };
