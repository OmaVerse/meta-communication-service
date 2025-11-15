const { emitEvent: emit } = require("../../websocket");
const pool = require("../../db2");
const axios = require("axios");
const { ensureChatSession, closeChatSession } = require("./chatSession");

const META_ACCESS_TOKEN = process.env.META_ACCESS_TOKEN;
const WABA_ID = process.env.WABA_ID;

if (!META_ACCESS_TOKEN) {
  console.error("Missing required environment variable: META_ACCESS_TOKEN");
  process.exit(1);
}

const phoneIdMap = {
  //phoneno. : phoen
  9773598346: "721970827666732",
};

async function update_message(messageId, emoji) {
  try {
    const result = await pool.query(
      `
      UPDATE messages
      SET reaction_emoji = $1
      WHERE message_id = $2
    RETURNING *
    `,
      [emoji, messageId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  } catch (error) {
    console.error("Error updating message:", error);
    return null;
  }
}

async function log_message(
  phoneNumber,
  message,
  type = "incoming_message",
  templateId = null,
  messageId = null,
  mediaUrl = null,
  mediaType = null,
  fileName = null,
  agentId = null,
  fromPhone = null,
  templateInfo = null,
  session_id = null,
  parentMessageId = null,
  reactionEmoji = null,
) {
  try {
    const deliveryStatus = [
      "outgoing_template",
      "outgoing_text",
      "outgoing_media",
    ].includes(type)
      ? "sent"
      : null;
    const deliveryTimestamp = deliveryStatus ? new Date().toISOString() : null;
    const templateInfoJson = templateInfo ? JSON.stringify(templateInfo) : null;
    console.log(templateInfoJson)
    // console.log( phoneNumber,
    //   message,
    //   type,
    //   templateId,
    //   messageId,
    //   mediaUrl,
    //   mediaType,
    //   fileName,
    //   agentId,
    //   fromPhone,
    //   deliveryStatus,
    //   deliveryTimestamp,
    //   templateInfoJson,
    //   session_id,
    //   parentMessageId,
    //   reactionEmoji || null,)

    const result = await pool.query(
      `
        INSERT INTO messages (
          phone_number, message, type, template_id, message_id,
          media_url, media_type, file_name, agent_id,
          from_phone, responded, message_delivery_status, read_status,
          delivery_timestamp, read_timestamp, failed_reason,
          timestamp, created_at, template_info, session_id,
          parent_message_id, reaction_emoji
        ) VALUES (
          $1, $2, $3, $4, $5,
          $6, $7, $8, $9,
          $10, false, $11, 'not_read',
          $12, null, null,
          NOW(), NOW(), $13, $14, $15,
          $16
        ) RETURNING id
      `,
      [
        phoneNumber,
        message,
        type,
        templateId,
        messageId,
        mediaUrl,
        mediaType,
        fileName,
        agentId,
        fromPhone,
        deliveryStatus,
        deliveryTimestamp,
        templateInfoJson,
        session_id,
        parentMessageId,
        reactionEmoji || null,
      ]
    );

    return result.rows[0].id;
  } catch (err) {
    console.error("[Log Message Error]", err.message);
    return null;
  }
}
function formatPhoneNumber(phoneNumber) {
  const cleaned = phoneNumber.replace(/\D/g, "");

  if (!cleaned.startsWith("91")) {
    return `91${cleaned}`;
  }

  return cleaned;
}

async function sendTemplate(
  templateName,
  phoneNumber,
  variables = [],
  agentId,
  mediaUrl = null,
  fromPhone
) {
  const phoneId = phoneIdMap[fromPhone];
  const url = `https://graph.facebook.com/v23.0/${phoneId}/messages`;
  const headers = {
    Authorization: `Bearer ${META_ACCESS_TOKEN}`,
    "Content-Type": "application/json",
  };

  const formattedPhone = formatPhoneNumber(phoneNumber);

  const payload = {
    messaging_product: "whatsapp",
    to: formattedPhone,
    type: "template",
    template: {
      name: templateName,
      language: { code: "en" },
      components: [],
    },
  };

  if (variables?.length > 0) {
    payload.template.components.push({
      type: "body",
      parameters: variables.map((v) => ({
        type: "text",
        text: String(v),
      })),
    });
  }

  if (mediaUrl) {
    payload.template.components.push({
      type: "header",
      parameters: [
        {
          type: "image",
          image: { link: mediaUrl },
        },
      ],
    });
  }

  try {
    const response = await axios.post(url, payload, { headers });
    const messageId = response.data?.messages?.[0]?.id || null;
    return { success: true, data: response.data, messageId };
  } catch (err) {
    console.error("[Template Send Error]", err.response?.data || err.message);
    return {
      success: false,
      error: err.response?.data || err.message,
    };
  }
}

async function sendTextMessage(phoneNumber, text, fromPhone, replyToMessageId) {
  const phoneId = phoneIdMap[phoneNumber];
  const url = `https://graph.facebook.com/v23.0/${fromPhone}/messages`;
  const formattedPhone = formatPhoneNumber(phoneNumber);

  const payload = {
    messaging_product: "whatsapp",
    to: formattedPhone,
    type: "text",
    text: { body: text },
    ...(replyToMessageId ? { context: { message_id: replyToMessageId } } : {}),
  };
  const headers = {
    Authorization: `Bearer ${META_ACCESS_TOKEN}`,
    "Content-Type": "application/json",
  };

  try {
    const response = await axios.post(url, payload, { headers });
    console.log(response.data)
    const messageId = response.data?.messages?.[0]?.id;
    return { success: true, data: response.data, messageId };
  } catch (err) {
    console.error("[Text Send Error]", err.response?.data || err.message);
    return { success: false, error: err.response?.data || err.message };
  }
}

async function sendImageMessage(
  phoneNumber,
  imageUrl,
  caption = "",
  fromPhone,
  replyToMessageId
) {
  const phoneId = phoneIdMap[phoneNumber];
  const url = `https://graph.facebook.com/v23.0/${fromPhone}/messages`;
  const formattedPhone = formatPhoneNumber(phoneNumber);

  const payload = {
    messaging_product: "whatsapp",
    to: formattedPhone,
    type: "image",
    image: {
      link: imageUrl,
      caption: caption,
    },
    ...(replyToMessageId ? { context: { message_id: replyToMessageId } } : {}),
  };

  const headers = {
    Authorization: `Bearer ${META_ACCESS_TOKEN}`,
    "Content-Type": "application/json",
  };

  try {
    const response = await axios.post(url, payload, { headers });
    const messageId = response.data?.messages?.[0]?.id;
    return { success: true, data: response.data, messageId };
  } catch (err) {
    console.error("[Image Send Error]", err.response?.data || err.message);
    return { success: false, error: err.response?.data || err.message };
  }
}

async function sendVideoMessage(
  phoneNumber,
  videoUrl,
  caption = "",
  fromPhone,
  replyToMessageId
) {
  const phoneId = phoneIdMap[phoneNumber];
  const url = `https://graph.facebook.com/v23.0/${fromPhone}/messages`;
  const formattedPhone = formatPhoneNumber(phoneNumber);

  const payload = {
    messaging_product: "whatsapp",
    to: formattedPhone,
    type: "video",
    video: {
      link: videoUrl,
      caption: caption,
    },
    ...(replyToMessageId ? { context: { message_id: replyToMessageId } } : {}),
  };

  const headers = {
    Authorization: `Bearer ${META_ACCESS_TOKEN}`,
    "Content-Type": "application/json",
  };

  try {
    const response = await axios.post(url, payload, { headers });
    const messageId = response.data?.messages?.[0]?.id;
    return { success: true, data: response.data, messageId };
  } catch (err) {
    console.error("[Video Send Error]", err.response?.data || err.message);
    return { success: false, error: err.response?.data || err.message };
  }
}

async function sendAudioMessage(phoneNumber, audioUrl, fromPhone, replyToMessageId) {
  const phoneId = phoneIdMap[phoneNumber];
  const url = `https://graph.facebook.com/v23.0/${fromPhone}/messages`;
  const formattedPhone = formatPhoneNumber(phoneNumber);

  const payload = {
    messaging_product: "whatsapp",
    to: formattedPhone,
    type: "audio",
    audio: {
      link: audioUrl,
    },
    ...(replyToMessageId ? { context: { message_id: replyToMessageId } } : {}),
  };

  const headers = {
    Authorization: `Bearer ${META_ACCESS_TOKEN}`,
    "Content-Type": "application/json",
  };

  try {
    const response = await axios.post(url, payload, { headers });
    const messageId = response.data?.messages?.[0]?.id;
    return { success: true, data: response.data, messageId };
  } catch (err) {
    console.error("[Audio Send Error]", err.response?.data || err.message);
    return { success: false, error: err.response?.data || err.message };
  }
}

async function sendDocumentMessage(
  phoneNumber,
  documentUrl,
  fileName,
  caption = "",
  fromPhone,
  replyToMessageId
) {
  const phoneId = phoneIdMap[phoneNumber];
  const url = `https://graph.facebook.com/v23.0/${fromPhone}/messages`;
  const formattedPhone = formatPhoneNumber(phoneNumber);

  const payload = {
    messaging_product: "whatsapp",
    to: formattedPhone,
    type: "document",
    document: {
      link: documentUrl,
      filename: fileName,
      caption: caption,
    },
    ...(replyToMessageId ? { context: { message_id: replyToMessageId } } : {}),
  };

  const headers = {
    Authorization: `Bearer ${META_ACCESS_TOKEN}`,
    "Content-Type": "application/json",
  };

  try {
    const response = await axios.post(url, payload, { headers });
    const messageId = response.data?.messages?.[0]?.id;
    return { success: true, data: response.data, messageId };
  } catch (err) {
    console.error("[Document Send Error]", err.response?.data || err.message);
    return { success: false, error: err.response?.data || err.message };
  }
}

async function sendReactionMessage(phoneNumber, emoji, messageId, fromPhone) {
  const phoneId = phoneIdMap[fromPhone];
  const url = `https://graph.facebook.com/v23.0/${phoneId}/messages`;
  const formattedPhone = formatPhoneNumber(phoneNumber);
  const payload = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: formattedPhone,
    type: "reaction",
    reaction: {
      message_id: messageId,
      emoji,
    },
  };
  const headers = {
    Authorization: `Bearer ${META_ACCESS_TOKEN}`,
    "Content-Type": "application/json",
  };
  try {
    const response = await axios.post(url, payload, { headers });
    const messageId = response.data?.messages?.[0]?.id || null;
    return { success: true, data: response.data, messageId };
  } catch (err) {
    return { success: false, error: err.response?.data || err.message };
  }
}
async function sendLocationRequest(phoneNumber, fromPhone, bodyText = "Please share your location.") {
  const phoneId = phoneIdMap[fromPhone];
  if (!phoneId) {
    return { success: false, error: "Invalid fromPhone: no phoneId mapped" };
  }

  const url = `https://graph.facebook.com/v23.0/${phoneId}/messages`;
  const payload = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: formatPhoneNumber(phoneNumber),
    type: "interactive",
    interactive: {
      type: "location_request_message",
      body: { text: bodyText },
      action: { name: "send_location" },
    },
  };

  const headers = {
    Authorization: `Bearer ${META_ACCESS_TOKEN}`,
    "Content-Type": "application/json",
  };

  try {
    const response = await axios.post(url, payload, { headers });
    const messageId = response.data?.messages?.[0]?.id || null;
    return { success: true, data: response.data, messageId };
  } catch (err) {
    return { success: false, error: err.response?.data || err.message };
  }
}

async function fetchTemplateInfo(templateName) {
  const url = `https://graph.facebook.com/v23.0/${WABA_ID}/message_templates?name=${templateName}`;
  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${META_ACCESS_TOKEN}`,
      },
    });
    return { success: true, data: response.data.data[0] };
  } catch (err) {
    console.error(
      "[Template Info Fetch Error]",
      err.response?.data || err.message
    );
    return { success: false, error: err.response?.data || err.message };
  }
}

function replaceTemplateVariables(template, variables) {
  let processedTemplate = JSON.parse(JSON.stringify(template));

  processedTemplate.components.forEach((component) => {
    if (component.type === "BODY" && component.text) {
      let text = component.text;

      variables.forEach((variable, index) => {
        const placeholder = `{{${index + 1}}}`;
        text = text.replace(
          new RegExp(placeholder.replace(/[{}]/g, "\\$&"), "g"),
          variable
        );
      });

      component.text = text;
    }
  });

  return processedTemplate;
}

const handleSendTemplate = async (req, res) => {
  const {
    template_id,
    phoneNumber,
    variables = [],
    agentId,
    mediaUrl,
    fromPhone,
  } = req.body;

  if (!template_id || !phoneNumber || !fromPhone || !agentId) {
    return res.status(400).json({
      success: false,
      message:
        "Missing required fields: template_id, phoneNumber, fromPhone and agentId are required",
    });
  }

  try {
    const result = await sendTemplate(
      template_id,
      phoneNumber,
      variables,
      agentId,
      mediaUrl,
      fromPhone
    );

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: result.error,
        message: "Failed to send template",
      });
    }
    const templateInfoRes = await fetchTemplateInfo(template_id);
    let updatedTemplateInfo = null;

    if (templateInfoRes.success) {
      const templateObj = templateInfoRes.data;
      updatedTemplateInfo = replaceTemplateVariables(templateObj, variables);

      emit("template_sent", {
        messageId: result.messageId,
        phoneNumber,
        templateId: template_id,
        variables,
        agentId,
        fromPhone,
        sentAt: new Date().toISOString(),
        type: "outgoing_template",
        message: updatedTemplateInfo,
      });
    }
    await pool.query(
      `
      INSERT INTO interakt_users (phone_number, last_message, type, last_updated_at, agent_id, status)
      VALUES ($1, $2, 'outgoing_template', NOW(), $3, $4)
      ON CONFLICT (phone_number) DO UPDATE
        SET last_message = EXCLUDED.last_message,
            type = EXCLUDED.type,
            last_updated_at = NOW(),
            agent_id = EXCLUDED.agent_id,
            status = $4
      `,
      [phoneNumber.trim(), updatedTemplateInfo, agentId, "ASSIGNED"]
    );
    const session = await ensureChatSession({ agentId, fromPhone, phoneNumber });

    const messageDocId = await log_message(
      phoneNumber,
      `Template: ${template_id} sent with variables: ${JSON.stringify(variables)}`,
      "outgoing_template",
      template_id,
      result.messageId,
      mediaUrl,
      mediaUrl ? "image" : "template",
      null,
      agentId,
      fromPhone,
      updatedTemplateInfo,
      session.id
    );

    return res.status(200).json({
      success: true,
      data: result.data,
      messageDocId,
      message: "Template sent and logged successfully",
    });
  } catch (err) {
    console.error("[Template API Error]", err);
    return res.status(500).json({
      success: false,
      error: err.message,
      message: "Internal server error",
    });
  }
};

const handleSendText = async (req, res) => {
  const { phoneNumber, text, agentId, fromPhone, replyToMessageId } = req.body;

  const phoneId = phoneIdMap[fromPhone];
  if (!phoneId || !phoneNumber || !text) {
    return res.status(400).json({
      success: false,
      message:
        "Missing required fields: fromPhone (valid), phoneNumber, and text",
    });
  }

  try {
    const result = await sendTextMessage(phoneNumber, text, phoneId, replyToMessageId);

    if (result.success) {
      emit("text_sent", {
        messageId: result.messageId,
        phoneNumber,
        agentId,
        fromPhone,
        lastMessage: text,
        parentMessageId: replyToMessageId,
        createdAt: new Date().toISOString(),
      });

      await pool.query(
        `
        INSERT INTO interakt_users (phone_number, last_message, type, last_updated_at, agent_id, status)
        VALUES ($1, $2, 'outgoing_text', NOW(), $3, $4)
        ON CONFLICT (phone_number) DO UPDATE
          SET last_message = EXCLUDED.last_message,
              type = EXCLUDED.type,
              last_updated_at = NOW(),
              agent_id = EXCLUDED.agent_id,
              status = $4
        `,
        [phoneNumber.trim(), text, agentId, "ASSIGNED"]
      );
      const session = await ensureChatSession({ agentId, fromPhone, phoneNumber });
      const messageDocId = await log_message(
        phoneNumber,
        text,
        "outgoing_text",
        null,
        result.messageId,
        null,
        "text",
        null,
        agentId,
        fromPhone,
        null,
        session.id,
        replyToMessageId
      );

      return res.status(200).json({
        success: true,
        data: result.data,
        messageDocId,
        message: "Text message sent successfully",
      });
    }

    return res.status(500).json({
      success: false,
      error: result.error,
      message: "Failed to send text message",
    });
  } catch (err) {
    console.error("[Text API Error]", err);
    return res.status(500).json({
      success: false,
      error: err.message,
      message: "Internal server error",
    });
  }
};

const handleSendImage = async (req, res) => {
  const { phoneNumber, imageUrl, caption = "", agentId, fromPhone, replyToMessageId } = req.body;

  const phoneId = phoneIdMap[fromPhone];
  if (!phoneId || !phoneNumber || !imageUrl) {
    return res.status(400).json({
      success: false,
      message:
        "Missing required fields: phoneNumber, PhoneId, imageUrl are required",
    });
  }

  try {
    const result = await sendImageMessage(
      phoneNumber,
      imageUrl,
      caption,
      phoneId,
      replyToMessageId
    );

    if (result.success) {

      emit("image_sent", {
        messageId: result.messageId,
        phoneNumber,
        agentId,
        fromPhone,
        imageUrl,
        caption,
        parentMessageId: replyToMessageId,
        sentAt: new Date().toISOString(),
      });
      await pool.query(
        `
        INSERT INTO interakt_users (phone_number, last_message, type, last_updated_at, agent_id, status)
        VALUES ($1, $2, 'outgoing_image', NOW(), $3, $4)
        ON CONFLICT (phone_number) DO UPDATE
          SET last_message = EXCLUDED.last_message,
              type = EXCLUDED.type,
              last_updated_at = NOW(),
              agent_id = EXCLUDED.agent_id,
              status = $4
        `,
        [phoneNumber.trim(), caption || "Image sent", agentId, "ASSIGNED"]
      );
      const session = await ensureChatSession({ agentId, fromPhone, phoneNumber });

      const messageDocId = await log_message(
        phoneNumber,
        caption || "Image sent",
        "outgoing_media",
        null,
        result.messageId,
        imageUrl,
        "image",
        null,
        agentId,
        fromPhone,
        null,
        session.id,
        replyToMessageId
      );

      return res.status(200).json({
        success: true,
        data: result.data,
        messageDocId,
        message: "Image sent successfully",
      });
    }

    return res.status(500).json({
      success: false,
      error: result.error,
      message: "Failed to send image",
    });
  } catch (err) {
    console.error("[Image API Error]", err);
    return res.status(500).json({
      success: false,
      error: err.message,
      message: "Internal server error",
    });
  }
};

const handleSendVideo = async (req, res) => {
  const { phoneNumber, videoUrl, caption = "", agentId, fromPhone, replyToMessageId } = req.body;

  const phoneId = phoneIdMap[fromPhone];
  if (!phoneId || !phoneNumber || !videoUrl) {
    return res.status(400).json({
      success: false,
      message:
        "Missing required fields: phoneNumber, PhoneId, videoUrl are required",
    });
  }

  try {
    const result = await sendVideoMessage(
      phoneNumber,
      videoUrl,
      caption,
      phoneId,
      replyToMessageId
    );

    if (result.success) {

      emit("video_sent", {
        messageId: result.messageId,
        phoneNumber,
        agentId,
        fromPhone,
        url: videoUrl,
        caption,
        parentMessageId: replyToMessageId,
        sentAt: new Date().toISOString(),
      });
      await pool.query(
        `
        INSERT INTO interakt_users (phone_number, last_message, type, last_updated_at, agent_id, status)
        VALUES ($1, $2, 'outgoing_video', NOW(), $3, $4)
        ON CONFLICT (phone_number) DO UPDATE
          SET last_message = EXCLUDED.last_message,
              type = EXCLUDED.type,
              last_updated_at = NOW(),
              agent_id = EXCLUDED.agent_id,
              status = $4
        `,
        [phoneNumber.trim(), caption || "Video sent", agentId, "ASSIGNED"]
      );
      const session = await ensureChatSession({ agentId, fromPhone, phoneNumber });
      const messageDocId = await log_message(
        phoneNumber,
        caption || "Video sent",
        "outgoing_media",
        null,
        result.messageId,
        videoUrl,
        "video",
        null,
        agentId,
        fromPhone,
        null,
        session.id,
        replyToMessageId
      );

      return res.status(200).json({
        success: true,
        data: result.data,
        messageDocId,
        message: "Video sent successfully",
      });
    }

    return res.status(500).json({
      success: false,
      error: result.error,
      message: "Failed to send video",
    });
  } catch (err) {
    console.error("[Video API Error]", err);
    return res.status(500).json({
      success: false,
      error: err.message,
      message: "Internal server error",
    });
  }
};

const handleSendAudio = async (req, res) => {
  const { phoneNumber, audioUrl, agentId, fromPhone, replyToMessageId } = req.body;

  const phoneId = phoneIdMap[fromPhone];
  if (!phoneId || !phoneNumber || !audioUrl) {
    return res.status(400).json({
      success: false,
      message:
        "Missing required fields: phoneNumber, PhoneId, audioUrl are required",
    });
  }

  try {
    const result = await sendAudioMessage(phoneNumber, audioUrl, phoneId, replyToMessageId);

    if (result.success) {

      emit("audio_sent", {
        messageId: result.messageId,
        phoneNumber,
        agentId,
        fromPhone,
        url: audioUrl,
        parentMessageId: replyToMessageId,
        sentAt: new Date().toISOString(),
      });
      await pool.query(
        `
        INSERT INTO interakt_users (phone_number, last_message, type, last_updated_at, agent_id, status)
        VALUES ($1, $2, 'outgoing_audio', NOW(), $3, $4)
        ON CONFLICT (phone_number) DO UPDATE
          SET last_message = EXCLUDED.last_message,
              type = EXCLUDED.type,
              last_updated_at = NOW(),
              agent_id = EXCLUDED.agent_id,
              status = $4
        `,
        [phoneNumber.trim(), "Audio sent", agentId, "ASSIGNED"]
      );
      const session = await ensureChatSession({ agentId, fromPhone, phoneNumber });

      const messageDocId = await log_message(
        phoneNumber,
        "Audio sent",
        "outgoing_media",
        null,
        result.messageId,
        audioUrl,
        "audio",
        null,
        agentId,
        fromPhone,
        null,
        session.id,
        replyToMessageId
      );
      return res.status(200).json({
        success: true,
        data: result.data,
        messageDocId,
        message: "Audio sent successfully",
      });
    }

    return res.status(500).json({
      success: false,
      error: result.error,
      message: "Failed to send audio",
    });
  } catch (err) {
    console.error("[Audio API Error]", err);
    return res.status(500).json({
      success: false,
      error: err.message,
      message: "Internal server error",
    });
  }
};

const handleSendDocument = async (req, res) => {
  const {
    phoneNumber,
    documentUrl,
    fileName,
    caption = "",
    agentId,
    fromPhone,
    replyToMessageId
  } = req.body;

  const phoneId = phoneIdMap[fromPhone];
  if (!phoneId || !phoneNumber || !documentUrl || !fileName) {
    return res.status(400).json({
      success: false,
      message:
        "Missing required fields: phoneNumber, documentUrl, fileName, and phoneId are required",
    });
  }

  try {
    await ensureChatSession({ agentId, fromPhone, phoneNumber });
    const result = await sendDocumentMessage(
      phoneNumber,
      documentUrl,
      fileName,
      caption,
      phoneId,
      replyToMessageId
    );

    if (result.success) {
      const messageDocId = await log_message(
        phoneNumber,
        caption || `Document sent: ${fileName}`,
        "outgoing_media",
        null,
        result.messageId,
        documentUrl,
        "document",
        fileName,
        agentId,
        fromPhone,
        null,
        session.id,
        replyToMessageId
      );

      emit("document_sent", {
        messageId: result.messageId,
        phoneNumber,
        agentId,
        fromPhone,
        url: documentUrl,
        fileName,
        caption,
        parentMessageId: replyToMessageId,
        sentAt: new Date().toISOString(),
      });

      return res.status(200).json({
        success: true,
        data: result.data,
        messageDocId,
        message: "Document sent successfully",
      });
    }

    return res.status(500).json({
      success: false,
      error: result.error,
      message: "Failed to send document",
    });
  } catch (err) {
    console.error("[Document API Error]", err);
    return res.status(500).json({
      success: false,
      error: err.message,
      message: "Internal server error",
    });
  }
};
const handleSendReaction = async (req, res) => {
  const { phoneNumber, emoji, messageId, agentId, fromPhone } = req.body;
  if (!phoneNumber || !emoji || !messageId || !fromPhone || !agentId) {
    return res.status(400).json({
      success: false,
      message: "phoneNumber, emoji, messageId, fromPhone, agentId are required",
    });
  }
  try {
    const result = await sendReactionMessage(phoneNumber, emoji, messageId, fromPhone);
    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: result.error,
        message: "Failed to send reaction",
      });
    }
    emit("reaction_sent", {
      phoneNumber,
      agentId,
      fromPhone,
      emoji,
      messageId,
      sentAt: new Date().toISOString(),
    });

    const session = await ensureChatSession({ agentId, fromPhone, phoneNumber });
    const messageDocId = await update_message(
      messageId,
      emoji
    );
    return res.status(200).json({
      success: true,
      message: "Reaction sent successfully"
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message,
      message: "Internal server error"
    });
  }
};

const handleRequestLocation = async (req, res) => {
  const { fromPhone, phoneNumber, bodyText, agentId } = req.body;

  if (!phoneNumber || !fromPhone || !agentId) {
    return res.status(400).json({
      success: false,
      message: "phoneNumber, fromPhone, agentId are required",
    });
  }

  try {
    const result = await sendLocationRequest(phoneNumber, fromPhone, bodyText);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: result.error,
        message: "Failed to send location request",
      });
    }

    // emit event for real-time tracking
    emit("location_request_sent", {
      phoneNumber,
      agentId,
      fromPhone,
      sentAt: new Date().toISOString(),
    });
    await ensureChatSession({ agentId, fromPhone, phoneNumber });

    return res.status(200).json({
      success: true,
      message: "Location request sent successfully",
      messageId: result.messageId,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message,
      message: "Internal server error",
    });
  }
};

const handleGetTemplates = async (req, res) => {
  try {
    const response = await axios.get(
      `https://graph.facebook.com/v23.0/${WABA_ID}/message_templates`,
      {
        headers: {
          Authorization: `Bearer ${META_ACCESS_TOKEN}`,
        },
      }
    );
    return res.status(200).json({ success: true, data: response.data.data });
  } catch (err) {
    console.error("[Get Templates Error]", err.response?.data || err.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: err.response?.data || err.message,
    });
  }
};
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const handleSendBulkTemplate = async (req, res) => {
  const {
    phoneNumbers,
    template_id,
    variables = [],
    agentId,
    mediaUrl,
    fromPhone,
  } = req.body;

  if (!phoneNumbers || !Array.isArray(phoneNumbers) || phoneNumbers.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Missing or invalid 'phoneNumbers' field. It must be a non-empty array.",
    });
  }

  if (!template_id || !fromPhone || !agentId) {
    return res.status(400).json({
      success: false,
      message: "Missing required fields: template_id, fromPhone and agentId are required",
    });
  }

  res.status(202).json({
    success: true,
    message: `Bulk template sending initiated for ${phoneNumbers.length} numbers. This will be processed in the background.`,
  });

  (async () => {
    try {
      const templateInfoRes = await fetchTemplateInfo(template_id);
      let updatedTemplateInfo = null;

      if (templateInfoRes.success) {
        const templateObj = templateInfoRes.data;
        updatedTemplateInfo = replaceTemplateVariables(templateObj, variables);
      }

      for (const phoneNumber of phoneNumbers) {
        console.log(`Sending template to ${phoneNumber}...`);
        const result = await sendTemplate(
          template_id,
          phoneNumber,
          variables,
          agentId,
          mediaUrl,
          fromPhone
        );

        if (result.success) {
          console.log(`Successfully sent template to ${phoneNumber}. Message ID: ${result.messageId}`);

          await pool.query(
            `
            INSERT INTO interakt_users (phone_number, last_message, type, last_updated_at, agent_id, status)
            VALUES ($1, $2, 'outgoing_template', NOW(), $3, $4)
            ON CONFLICT (phone_number) DO UPDATE
              SET last_message = EXCLUDED.last_message,
                  type = EXCLUDED.type,
                  last_updated_at = NOW(),
                  agent_id = EXCLUDED.agent_id,
                  status = $4
            `,
            [phoneNumber.trim(), updatedTemplateInfo, agentId, "ASSIGNED"]
          );

          const session = await ensureChatSession({ agentId, fromPhone, phoneNumber });

          await log_message(
            phoneNumber,
            `Template: ${template_id} sent with variables: ${JSON.stringify(variables)}`,
            "outgoing_template",
            template_id,
            result.messageId,
            mediaUrl,
            mediaUrl ? "image" : "template",
            null,
            agentId,
            fromPhone,
            updatedTemplateInfo,
            session.id
          );

          emit("template_sent", {
            messageId: result.messageId,
            phoneNumber,
            templateId: template_id,
            variables,
            agentId,
            fromPhone,
            sentAt: new Date().toISOString(),
            type: "outgoing_template",
            message: updatedTemplateInfo,
          });

        } else {
          console.error(`Failed to send template to ${phoneNumber}:`, result.error);
        }
        await sleep(5000);
      }
      console.log("Bulk template sending process finished.");

    } catch (err) {
      console.error("[Bulk Template API Error]", err);
    }
  })();
};
const handleSendMarketingCampaign = async (req, res) => {
  const {
    phoneNumbers,
    template_id,
    variables = [],
    agentId,
    mediaUrl,
    fromPhone,
    campaignName
  } = req.body;

  if (!phoneNumbers || !Array.isArray(phoneNumbers) || phoneNumbers.length === 0) {
    return res.status(400).json({
      success: false,
      message: "The 'phoneNumbers' field must be a non-empty array.",
    });
  }

  if (!template_id || !fromPhone || !agentId) {
    return res.status(400).json({
      success: false,
      message: "Missing required fields: template_id, fromPhone, and agentId are required.",
    });
  }

  res.status(202).json({
    success: true,
    message: `Marketing campaign '${campaignName || template_id}' initiated for ${phoneNumbers.length} numbers. Processing will occur in the background.`,
  });

  (async () => {
    console.log(`[Marketing Campaign] Starting campaign: ${campaignName || template_id}`);
    try {
      const templateInfoRes = await fetchTemplateInfo(template_id);
      let updatedTemplateInfo = null;

      if (templateInfoRes.success) {
        updatedTemplateInfo = replaceTemplateVariables(templateInfoRes.data, variables);
      }

      for (const phoneNumber of phoneNumbers) {
        console.log(`[Marketing Campaign] Sending to ${phoneNumber}...`);
        const result = await sendTemplate(
          template_id,
          phoneNumber,
          variables,
          agentId,
          mediaUrl,
          fromPhone
        );

        if (result.success) {
          console.log(`[Marketing Campaign] Successfully sent to ${phoneNumber}. Message ID: ${result.messageId}`);

          const session = await ensureChatSession({ agentId, fromPhone, phoneNumber });
          await log_message(
            phoneNumber,
            `Marketing Template: ${template_id}`,
            "outgoing_template",
            template_id,
            result.messageId,
            mediaUrl,
            mediaUrl ? "image" : "template",
            null,
            agentId,
            fromPhone,
            updatedTemplateInfo,
            session.id
          );

          emit("marketing_message_sent", {
            messageId: result.messageId,
            phoneNumber,
            templateId: template_id,
            variables,
            agentId,
            fromPhone,
            sentAt: new Date().toISOString(),
            type: "outgoing_marketing_template",
            message: updatedTemplateInfo,
          });

        } else {
          console.error(`[Marketing Campaign] Failed to send to ${phoneNumber}:`, result.error);
        }

        await sleep(1000);
      }
      console.log(`[Marketing Campaign] Finished campaign: ${campaignName || template_id}`);

    } catch (err) {
      console.error("[Marketing Campaign Error]", err);
    }
  })();
};

module.exports = {
  sendTextMessage,
  sendLocationRequest,
  handleSendTemplate,
  handleSendText,
  handleSendImage,
  handleSendVideo,
  handleSendAudio,
  handleSendDocument,
  handleRequestLocation,
  handleGetTemplates,
  handleSendReaction,
  log_message,
  update_message,
  handleSendBulkTemplate,
  handleSendMarketingCampaign
};