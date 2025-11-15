const express = require("express");
const cors = require("cors");
require("dotenv").config();
const app = express();
const PORT = process.env.PORT || 3000;
const { emitEvent: emit } = require("./websocket");
const pool = require("./db2");
const { getMediaMessage } = require("./mediaHandler2");
const {
  handleUserResponse,
  getLastUnrespondedTemplate,
  markTemplateResponded,
} = require("./controllers/interakt/interakt");
const { uploadImageFromBuffer } = require("./helper");
const axios = require("axios");
const {
  ensureUserChatSession,
} = require("./controllers/whatsappMeta/chatSession");
const { runDailyFetch } = require("./controllers/exotel/exotel");
const pickupFlowController = require("./controllers/whatsappMeta/pickupFlowController");
const reviewFlowController = require("./controllers/whatsappMeta/reviewFlowController");
const { startAgentCountJob } = require("./scripts/updateAgentTotal");
const { startLeaveJob } = require("./scripts/leave");
const cron = require("node-cron");

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const http = require("http");
const { setupWebSocket } = require("./websocket");

const {
  log_message,
  update_message,
} = require("./controllers/whatsappMeta/whatsappMeta");
const server = http.createServer(app);
const WHATSAPP_TOKEN = process.env.META_ACCESS_TOKEN;

setupWebSocket(server);
const agentRoute = require("./routes/agent");
const interaktRoute = require("./routes/interakt");
const exotelRoute = require("./routes/exotel");
const whatsappMetaRoute = require("./routes/whatsappMeta");
const groupServiceRoute = require("./routes/groupService");
const reportRoute = require("./routes/report");
const instagramRoute = require("./routes/instagram");
const facebookRoute = require("./routes/facebook");
const msg91Route = require("./routes/msg91");
const myOperatorRoute = require("./routes/myOperator");

app.use("/api", interaktRoute);
app.use("/api", exotelRoute);
app.use("/api/agent", agentRoute);
app.use("/api/wa", whatsappMetaRoute);
app.use("/api/group", groupServiceRoute);
app.use("/api", reportRoute);
app.use("/api/insta", instagramRoute);
app.use("/api/facebook", facebookRoute);
app.use("/api/msg91", msg91Route);
app.use("/api", myOperatorRoute);

startAgentCountJob();
startLeaveJob();

app.get("/api/h", (req, res) => {
  res.json({
    success: true,
    message: "API running",
    timestamp: new Date().toISOString(),
  });
});

const WEBHOOK_VERIFY_TOKEN = "mytoken";

app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const challenge = req.query["hub.challenge"];
  const token = req.query["hub.verify_token"];
  console.log(`Webhook verification request: mode=${mode}, token=${token}`);
  console.log("webhook verification request received");
  console.log("req.query:", JSON.stringify(req.query, null, 2));

  if (mode && token === WEBHOOK_VERIFY_TOKEN) {
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

app.post("/webhook", async (req, res) => {
  console.log("Webhook request received:", JSON.stringify(req.body, null, 2));
  const { entry } = req.body;
  emit("incoming_whatsappWebhook", {
    entry,
    timestamp: new Date().toISOString(),
  });

  if (!entry || entry.length === 0) {
    return res.status(400).send("Invalid Request");
  }

  const changes = entry[0].changes;

  if (!changes || changes.length === 0) {
    return res.status(400).send("Invalid Request");
  }

  const statuses = changes[0].value.statuses
    ? changes[0].value.statuses[0]
    : null;
  const messages = changes[0].value.messages
    ? changes[0].value.messages[0]
    : null;
  const contact = changes[0].value.metadata
    ? changes[0].value.metadata.display_phone_number
    : null;
  const profileName = changes[0].value.contacts
    ? changes[0].value.contacts[0].profile?.name
    : null;

  if (statuses) {
    emit("message_status_update", {
      phoneNumber: contact,
      id: statuses.id,
      status: statuses.status,
    });
    await pool.query(
      `
      UPDATE messages 
      SET read_status = $1,
          read_timestamp = NOW()
      WHERE message_id = $2
      `,
      [statuses.status, statuses.id],
    );
  }

  if (messages) {
    handleMetaMessageWebhook(messages, contact, profileName);
  }
  res.status(200).send("Webhook processed");
});

async function handleMetaMessageWebhook(message, contact, profileName) {
  let phoneNumber = message.from;
  const messageId = message.id;
  let mediaUrl = null;
  let mediaType = null;
  let fileName = null;
  let contentMessage = null;
  const parentMessageId = message.context?.id || null;
  if (contact.startsWith("91")) {
    contact = contact.slice(2);
  }

  if (phoneNumber.startsWith("91")) {
    phoneNumber = phoneNumber.slice(2);
  }
  const textContent = message.text?.body?.trim().toLowerCase();
  if (textContent === "schedule pickup now") {
    console.log(
      `Trigger phrase detected for ${phoneNumber}. Starting pickup flow.`,
    );

    pickupFlowController.startPickupFlow(phoneNumber, contact).catch((err) => {
      console.error("Error starting pickup flow:", err);
    });
    return;
  }
  if (textContent === "bad experience" || textContent === "review") {
    console.log(
      `Trigger phrase detected for ${phoneNumber}. Starting review flow.`,
    );
    reviewFlowController.startReviewFlow(phoneNumber, contact).catch((err) => {
      console.error("Error starting review flow:", err);
    });
    return;
  }

  const wasHandledByFlow = await pickupFlowController.handleUserMessage(
    message,
    contact,
  );
  if (wasHandledByFlow) {
    console.log(`Message from ${phoneNumber} was handled by the pickup flow.`);
    return;
  }
  const wasHandledByReviewFlow = await reviewFlowController.handleUserMessage(
    message,
    contact,
  );
  if (wasHandledByReviewFlow) {
    console.log(`Message from ${phoneNumber} was handled by the review flow.`);
    return;
  }

  console.log("Handling message from:", phoneNumber);
  console.log("Message ID:", messageId);
  console.log("Parent Message ID:", parentMessageId);

  if (message.type === "text") {
    contentMessage = message.text.body;
  }

  if (message.type === "button") {
    contentMessage = message.button.text;
  }

  if (message.type === "image") {
    const mediaId = message.image.id;
    fileName = message.image.caption || `${messageId}.jpg`;
    contentMessage = message.image.caption || "Image received";
    mediaType = "Image";

    mediaUrl = await downloadAndUploadMedia(mediaId, fileName);
  }

  if (message.type === "audio") {
    const mediaId = message.audio.id;
    fileName = `${messageId}.ogg`;
    contentMessage = "Voice message";
    mediaType = "Audio";
    mediaUrl = await downloadAndUploadMedia(mediaId, fileName);
  }

  if (message.type === "video") {
    const mediaId = message.video.id;
    fileName = message.video.caption || `${messageId}.mp4`;
    contentMessage = message.video.caption || "Video received";
    mediaType = "Video";
    mediaUrl = await downloadAndUploadMedia(mediaId, fileName);
  }

  if (message.type === "document") {
    const mediaId = message.document.id;
    fileName = message.document.filename || `${messageId}.pdf`;
    contentMessage = `Document received: ${fileName}`;
    mediaType = "Document";
    mediaUrl = await downloadAndUploadMedia(mediaId, fileName);
  }

  if (message.type === "reaction") {
    contentMessage = `Reacted with ${message.reaction.emoji}`;
    mediaType = "Reaction";
  }

  console.log("Extracted Meta webhook data:", {
    phoneNumber,
    contentMessage,
    mediaUrl,
    mediaType,
    messageId,
    fileName,
  });

  await pool.query(
    `
    INSERT INTO interakt_users (phone_number, agent_id, status, last_updated_at, name)
    VALUES ($1, '', $2, NOW(), $3)
    ON CONFLICT (phone_number)
    DO UPDATE SET
      status = EXCLUDED.status,
      last_updated_at = EXCLUDED.last_updated_at,
      name = EXCLUDED.name
    `,
    [phoneNumber, "OPEN", profileName],
  );

  const session = await ensureUserChatSession({
    phoneNumber,
    fromPhone: contact,
  });

  emit("user_response", {
    phoneNumber,
    message: contentMessage,
    mediaUrl,
    mediaType,
    messageId,
    fileName,
    assignedAt: new Date().toISOString(),
  });

  if (mediaType === "Reaction") {
    const updated = await update_message(
      message.reaction.message_id,
      message.reaction.emoji,
    );
    if (updated) {
      emit("reaction_sent", {
        emoji: message.reaction.emoji,
        messageId: message.reaction.message_id,
        updatedAt: new Date().toISOString(),
      });
      console.log(
        `Reaction updated with emoji ${message.reaction.emoji} for message ${messageId}`,
      );
    }
  } else if (mediaUrl && mediaType) {
    const mediaMessage = getMediaMessage(contentMessage, mediaType, fileName);
    await log_message(
      phoneNumber,
      mediaMessage,
      "incoming_media",
      null,
      messageId,
      mediaUrl,
      mediaType,
      fileName,
      null,
      null,
      null,
      null,
      session.id,
      parentMessageId,
    );
    console.log(`Media logged from ${phoneNumber}: ${mediaUrl} (${mediaType})`);
  } else if (contentMessage && contentMessage !== "None") {
    await log_message(
      phoneNumber,
      contentMessage,
      "incoming_message",
      null,
      messageId,
      null,
      "Text",
      null,
      null,
      null,
      null,
      session.id,
      parentMessageId,
    );
    console.log(`Text message logged from ${phoneNumber}: ${contentMessage}`);
  }

  await pool.query(
    `
    UPDATE interakt_users 
    SET last_message = $1, 
        type = $2,
        status = CASE 
                   WHEN status = $3 THEN $3
                   ELSE $4
                 END,
        last_updated_at = NOW()
    WHERE phone_number = $5
    `,
    [contentMessage, "incoming_message", "ASSIGNED", "OPEN", phoneNumber],
  );
  console.log(
    `[ActiveUsers] Updated: ${phoneNumber} with message: ${contentMessage}`,
  );

  if (
    contentMessage &&
    contentMessage !== "None" &&
    message.type !== "reaction"
  ) {
    console.log(`Processing response for phone number: ${phoneNumber}`);
    const lastTemplateDoc = await getLastUnrespondedTemplate(phoneNumber);
    if (lastTemplateDoc) {
      const templateId = lastTemplateDoc.template_id;
      await handleUserResponse(
        phoneNumber,
        contentMessage,
        templateId,
        contact,
      );
      await markTemplateResponded(lastTemplateDoc);
    }
  }
}

async function downloadAndUploadMedia(mediaId, filename = "media.jpg") {
  try {
    const mediaResp = await axios.get(
      `https://graph.facebook.com/v19.0/${mediaId}`,
      {
        headers: {
          Authorization: `Bearer ${WHATSAPP_TOKEN}`,
        },
      },
    );

    const mediaUrl = mediaResp.data.url;

    const fileResp = await axios.get(mediaUrl, {
      headers: {
        Authorization: `Bearer ${WHATSAPP_TOKEN}`,
      },
      responseType: "arraybuffer",
    });

    const buffer = Buffer.from(fileResp.data);
    const mimeType = fileResp.headers["content-type"];

    const firebaseUrl = await uploadImageFromBuffer(buffer, filename, mimeType);

    return firebaseUrl;
  } catch (err) {
    console.error(
      "Failed to download/upload media:",
      err.response?.data || err.message,
    );
    return null;
  }
}

app.use((err, req, res, next) => {
  console.error("Unhandled:", err);
  res.status(500).json({ success: false, message: "Unhandled server error" });
});

cron.schedule(
  "0 0 23 * * *",
  () => {
    console.log(
      " Cron job triggered at 11:00 PM - Starting daily call details fetch",
    );
    runDailyFetch();
  },
  {
    timezone: "Asia/Kolkata",
  },
);

server.listen(PORT, () => {
  console.log(`Listening on port ${PORT}`);
  console.log("Background unresponsive user checker is running...");
});
