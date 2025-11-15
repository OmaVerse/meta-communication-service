require("dotenv").config();
const db = require("../../db2");

const VERIFY_TOKEN = process.env.INSTA_WEBHOOK_VERIFY_TOKEN;

const verifyWebhook = (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode && token) {
    if (mode === "subscribe" && token === VERIFY_TOKEN) {
      console.log(" Instagram Webhook verified");
      return res.status(200).send(challenge);
    } else {
      return res.sendStatus(403);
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
    messageType = attachment.type;
    mediaUrl = attachment.payload?.url || null;
  }

  return { messageType, messageText, mediaUrl };
}

const handleWebhookEvent = async (req, res) => {
  try {
    const body = req.body;

    if (body.object !== "instagram") {
      return res.sendStatus(404);
    }

    for (let entry of body.entry) {
      if (entry.messaging) {
        for (let event of entry.messaging) {
          if (event.message) {
            const { messageType, messageText, mediaUrl } = extractMessageData(event.message);
            await db.query(
              `INSERT INTO insta_messages
                (sender_id, recipient_id, message_type, message_text, media_url, message_id, direction, status, created_at, updated_at)
               VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
               ON CONFLICT (message_id) DO NOTHING`,
              [
                event.sender.id,
                event.recipient.id,
                messageType,
                messageText,
                mediaUrl,
                event.message.mid || event.message.id,
                "incoming",
                "received",
                new Date(),
                new Date()
              ]
            );
            console.log(" DM saved via entry.messaging");
          }
        }
      }

      if (entry.changes) {
        for (let change of entry.changes) {
          if (change.field === "messages") {
            const msg = change.value;
            await db.query(
              `INSERT INTO insta_messages
                (sender_id, recipient_id, message_type, message_text, media_url, message_id, direction, status, created_at, updated_at)
               VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
               ON CONFLICT (message_id) DO NOTHING`,
              [
                msg.from?.id || null,
                msg.to?.id || null,
                "text",
                msg.text || null,
                null,
                msg.id,
                "incoming",
                "received",
                new Date(),
                new Date()
              ]
            );
            console.log(" DM saved via entry.changes");
          }

          if (change.field === "comments") {
            const comment = change.value;
            console.log(` Incoming Comment on Media ${comment.media.id}`);

            await db.query(
              `INSERT INTO insta_comment
                (comment_id, media_id, sender_id, text, like_count, created_at, updated_at)
               VALUES ($1,$2,$3,$4,$5,$6,$7)
               ON CONFLICT (comment_id) DO NOTHING`,
              [
                comment.id,
                comment.media.id,
                comment.from?.id || null,
                comment.text,
                comment.like_count || 0,
                new Date(),
                new Date()
              ]
            );
          }

          if (change.field === "mentions") {
            const mention = change.value;
            console.log(`Incoming Mention in Story ${mention.media.id}`);

            await db.query(
              `INSERT INTO insta_mention
                (mention_id, story_id, sender_id, mentioned_user, created_at)
               VALUES ($1,$2,$3,$4,$5)
               ON CONFLICT (mention_id) DO NOTHING`,
              [
                mention.id,
                mention.media.id,
                mention.from?.id || null,
                mention.user || null,
                new Date()
              ]
            );
          }
        }
      }
    }

    res.status(200).send("EVENT_RECEIVED");
  } catch (err) {
    console.error("Webhook Error:", err);
    res.sendStatus(500);
  }
};
module.exports = { verifyWebhook, handleWebhookEvent };
