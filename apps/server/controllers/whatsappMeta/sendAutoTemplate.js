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
  session_id = null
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

    const result = await pool.query(
      `
        INSERT INTO messages (
          phone_number, message, type, template_id, message_id,
          media_url, media_type, file_name, agent_id,
          from_phone, responded, message_delivery_status, read_status,
          delivery_timestamp, read_timestamp, failed_reason,
          timestamp, created_at, template_info, session_id
        ) VALUES (
          $1, $2, $3, $4, $5,
          $6, $7, $8, $9,
          $10, false, $11, 'not_read',
          $12, null, null,
          NOW(), NOW(), $13, $14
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
        templateInfo ? JSON.stringify(templateInfo) : null,
        session_id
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

async function sendAutoTemplate(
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
  
  const handleSendAutoTemplate = async (req, res) => {
    const {
      template_id,
      phoneNumber,
      variables = [],
      agentId = null, 
      mediaUrl,
    } = req.body;
    const fromPhone = "9773598346";
  
    if (!template_id || !phoneNumber) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: template_id and phoneNumber are required",
      });
    }
  
    try {
      const result = await sendAutoTemplate(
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
  
  module.exports = {
    handleSendAutoTemplate,
  };