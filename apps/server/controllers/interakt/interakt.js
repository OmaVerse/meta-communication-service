const { emitEvent: emit } = require("../../websocket");
const pool = require("../../db2");
const axios = require("axios");
const { ensureUserChatSession } = require("../../controllers/whatsappMeta/chatSession");
const { generateUUID } = require("../../helper");
const {
  upsertActiveUser,
  removeFromActiveUsers,
  processInactiveUsers,
} = require("../../activeUsers2");
const {
  getMediaMessage,
  sendImageMessage,
  sendDocumentMessage,
  sendVideoMessage,
  sendAudioMessage,
} = require("../../mediaHandler2");
const INTERAKT_API_URL = process.env.INTERAKT_API_URL;
const ACCESS_TOKEN = process.env.INTERAKT_ACCESS_TOKEN;

const templateMap = {
  Placed: "pickup_placed",
  Scheduled: "scheduled_1",
  "Picker Assigned": "copy_of_picker_assigned",
  Completed: "completed",
  Cancelled: "copy_of_cancelled",
  ReSchedule: "pickup_rescheduled",
  ReScheduled: "pickup_rescheduled",
};

async function removeFromScalls(phoneNumber) {
  try {
    const result = await pool.query(
      "DELETE FROM scalls WHERE phone_number = $1 RETURNING id",
      [phoneNumber]
    );

    if (result.rowCount > 0) {
      console.log(
        `[Scalls] Removed ${result.rowCount} entries for ${phoneNumber}`
      );
    }
  } catch (error) {
    console.error(
      "Failed to remove entries from Scalls in PostgreSQL:",
      error.message
    );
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
  agentId = null
) {
  try {
    // Check if a message with the same messageId already exists
    if (messageId) {
      const checkQuery = `SELECT id FROM messages WHERE message_id = $1 LIMIT 1`;
      const checkResult = await pool.query(checkQuery, [messageId]);

      if (checkResult.rows.length > 0) {
        console.log(
          `Message with ID ${messageId} already exists. Skipping insert.`
        );
        return checkResult.rows[0].id; // or return null if you don't want to return anything
      }
    }
    const deliveryStatus = [
      "outgoing_template",
      "outgoing_text",
      "outgoing_media",
    ].includes(type)
      ? "sent"
      : null;
    const deliveryTimestamp = deliveryStatus ? new Date().toISOString() : null;

    const insertQuery = `
        INSERT INTO messages (
          phone_number, message, type, template_id, message_id,
          media_url, media_type, file_name, agent_id,
          responded, message_delivery_status, read_status,
          delivery_timestamp, read_timestamp, failed_reason,
          timestamp, created_at
        )
        VALUES (
          $1, $2, $3, $4, $5,
          $6, $7, $8, $9,
          $10, $11, $12,
          $13, $14, $15,
          NOW(), NOW()
        )
        RETURNING id
      `;

    const values = [
      phoneNumber,
      message,
      type,
      templateId,
      messageId,
      mediaUrl,
      mediaType,
      fileName,
      agentId,
      false,
      deliveryStatus,
      "not_read",
      deliveryTimestamp,
      null,
      null,
    ];

    const result = await pool.query(insertQuery, values);
    const insertedId = result.rows[0].id;

    console.log(`Stored message from ${phoneNumber}: ${message}`);
    await upsertActiveUser(phoneNumber, message, type);
    await removeFromScalls(phoneNumber);

    return insertedId;
  } catch (error) {
    console.error("Failed to store message in PostgreSQL:", error.message);
    return null;
  }
}

async function createTemplateTrackingRecord(
  phoneNumber,
  templateId,
  variables = []
) {
  try {
    const now = new Date();
    const createdAt = now.toISOString();
    const date = now.toISOString().split("T")[0];
    const time = now.toTimeString().slice(0, 5);

    const insertQuery = `
        INSERT INTO template_tracking (
          phone_number, template_id, variables,
          checked, processed, created_at, date, time
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id
      `;

    const values = [
      phoneNumber,
      templateId,
      JSON.stringify(sanitizeVariables(variables)),
      false,
      false,
      createdAt,
      date,
      time,
    ];

    const result = await pool.query(insertQuery, values);
    const insertedId = result.rows[0].id;

    console.log(
      `Created tracking record for ${phoneNumber}, template: ${templateId}, ID: ${insertedId}`
    );
    return insertedId;
  } catch (error) {
    console.error(
      "Failed to create tracking record in PostgreSQL:",
      error.message
    );
    return null;
  }
}

async function sendTemplate(
  templateName,
  phoneNumber,
  variables = [],
  agentId,
  mediaUrl = null
) {
  const payload = {
    countryCode: "+91",
    phoneNumber: phoneNumber.toString(),
    callbackData: "status-update",
    type: "Template",
    template: {
      name: templateName,
      languageCode: "en",
      bodyValues: variables,
    },
  };

  if (mediaUrl) {
    payload.template.headerValues = [mediaUrl];
  }

  try {
    const response = await axios.post(INTERAKT_API_URL, payload, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${ACCESS_TOKEN}`,
      },
    });

    console.log(`Template ${templateName} sent successfully to ${phoneNumber}`);
    return {
      success: true,
      data: response.data,
      messageId: response.data?.message_id || response.data?.id || null,
    };
  } catch (err) {
    console.error(
      `Failed to send template ${templateName} to ${phoneNumber}:`,
      err.response?.data || err.message
    );
    return { success: false, error: err.response?.data || err.message };
  }
}

const handleSendTemplate = async (req, res) => {
  try {
    const { template_id, phoneNumber, variables, agentId } = req.body;

    if (!template_id || !phoneNumber) {
      return res.status(400).json({
        success: false,
        message: "Missing template_id or phoneNumber",
      });
    }

    const templateVariables = Array.isArray(variables) ? variables : [];
    const result = await sendTemplate(
      template_id,
      phoneNumber,
      templateVariables,
      agentId
    );

    if (result.success) {
      const messageDocId = await log_message(
        phoneNumber,
        `Template: ${template_id} sent`,
        "outgoing_template",
        template_id,
        result.messageId,
        null,
        "template",
        null,
        agentId
      );

      await createTemplateTrackingRecord(
        phoneNumber,
        template_id,
        templateVariables
      );

      emit("template_sent", {
        phoneNumber,
        templateId: template_id,
        variables: templateVariables,
        agentId,
        sentAt: new Date().toISOString(),
      });

      return res.status(200).json({
        success: true,
        message: `Template ${template_id} sent successfully`,
        data: result.data,
        messageDocId,
      });
    } else {
      return res.status(500).json({
        success: false,
        message: "Template sending failed",
        error: result.error,
      });
    }
  } catch (error) {
    console.error("Send-template error:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

const handleWebhook = async (req, res) => {
  console.log("Unified Webhook Triggered:", JSON.stringify(req.body, null, 2));

  try {
    const body = req.body;

    const webhookType = identifyWebhookType(body);
    console.log(`Webhook type identified: ${webhookType}`);

    switch (webhookType) {
      case "test":
        break;

      case "message":
        await handleMessageWebhook(body);
        break;
      case "delivery_status":
        await handleDeliveryStatusWebhook(body);
        break;
      // case 'button_click':
      //   await handleButtonClickWebhook(body);
      //   break;
      default:
        console.log("Unknown webhook type, logging for analysis");
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Unified webhook error:", error.message);
    res.status(500).json({ success: false, error: error.message });
  }
};

function identifyWebhookType(body) {
  if (body?.type === "Webhook Test") {
    console.log("webhook type");
    return "test";
  }
  if (body?.data?.message) {
    return "message";
  }

  if (
    body?.event?.button_text ||
    (body?.customer?.phone_number && body?.event)
  ) {
    return "button_click";
  }

  if (
    body?.data?.status ||
    body?.data?.message_status ||
    body?.status ||
    body?.message_status
  ) {
    return "delivery_status";
  }

  return "unknown";
}
function sanitizeVariables(input) {
  if (!Array.isArray(input)) return [];
  return input.map((v) => {
    if (v === undefined || typeof v === "function") return null;
    try {
      JSON.stringify(v);
      return v;
    } catch {
      return null;
    }
  });
}

async function getLastUnrespondedTemplate(phoneNumber) {
  const query = `
      SELECT *
      FROM messages
      WHERE phone_number = $1
        AND type ILIKE 'outgoing'
      ORDER BY timestamp DESC
      LIMIT 1
    `;

  const result = await pool.query(query, [phoneNumber]);
  return result.rows.length > 0 ? result.rows[0] : null;
}

async function handleMessageWebhook(body) {
  const phoneNumber = body?.data?.customer?.phone_number;
  const message = body?.data?.message?.message;
  const mediaUrl = body?.data?.message?.media_url;
  const mediaType = body?.data?.message?.message_content_type;
  const messageId = body?.data?.message?.id;
  const fileName = body?.data?.message?.filename;

  console.log("Extracted webhook data:", {
    phoneNumber,
    message,
    mediaUrl,
    mediaType,
    messageId,
    fileName,
  });

  await pool.query(
    `
  INSERT INTO interakt_users (phone_number, agent_id, status, last_updated_at)
  VALUES ($1, '', $2 , NOW())
  ON CONFLICT (phone_number) DO NOTHING
  `,
    [phoneNumber, "OPEN"]
  );

  emit("user_response", {
    phoneNumber,
    message,
    mediaUrl,
    mediaType,
    messageId,
    fileName,
    assignedAt: new Date().toISOString(),
  });

  if (phoneNumber) {
    if (mediaUrl && mediaType) {
      const mediaMessage = getMediaMessage(message, mediaType, fileName);

      await log_message(
        phoneNumber,
        mediaMessage,
        "incoming_media",
        null,
        messageId,
        mediaUrl,
        mediaType,
        fileName
      );
      console.log(
        `Media from ${phoneNumber}: ${mediaUrl} (${mediaType}) ${fileName ? `- ${fileName}` : ""}`
      );
    } else if (message && message !== "None") {
      await log_message(
        phoneNumber,
        message,
        "incoming_message",
        null,
        messageId,
        null,
        "text",
        null,
        null
      );
      console.log(`Message from ${phoneNumber}: ${message}`);
    }
    await pool.query(
      `
        UPDATE interakt_users 
        SET last_message = $1, 
            type = $2,
            last_updated_at = NOW()
        WHERE phone_number = $3
      `,
      [message, "incoming_message", phoneNumber]
    );

    if (message && message !== "None") {
      const lastTemplateDoc = await getLastUnrespondedTemplate(phoneNumber);
      if (lastTemplateDoc) {
        const templateId = lastTemplateDoc.template_id;

        await handleUserResponse(phoneNumber, message, templateId);
        await markTemplateResponded(lastTemplateDoc);
      }
    }
  }
}

async function markTemplateAsChecked(phoneNumber, templateId) {
  try {
    const result = await pool.query(
      `
        UPDATE template_tracking
        SET checked = true,
            checked_at = NOW(),
            checked_date = CURRENT_DATE,
            checked_time = TO_CHAR(NOW(), 'HH24:MI')
        WHERE id = (
          SELECT id FROM template_tracking
          WHERE phone_number = $1
            AND template_id = $2
            AND checked = false
            AND processed = false
          ORDER BY created_at DESC
          LIMIT 1
        )
        RETURNING id
      `,
      [phoneNumber, templateId]
    );

    // Fallback to processed=true if no unprocessed found
    if (result.rowCount === 0) {
      const fallback = await pool.query(
        `
          UPDATE template_tracking
          SET checked = true,
              checked_at = NOW(),
              checked_date = CURRENT_DATE,
              checked_time = TO_CHAR(NOW(), 'HH24:MI')
          WHERE id = (
            SELECT id FROM template_tracking
            WHERE phone_number = $1
              AND template_id = $2
              AND checked = false
              AND processed = true
            ORDER BY created_at DESC
            LIMIT 1
          )
          RETURNING id
        `,
        [phoneNumber, templateId]
      );

      if (fallback.rowCount > 0) {
        console.log(
          `Marked fallback template ${templateId} as checked for ${phoneNumber}`
        );
        return true;
      }
      return false;
    }

    console.log(`Marked template ${templateId} as checked for ${phoneNumber}`);
    return true;
  } catch (error) {
    console.error("Failed to mark template as checked:", error.message);
    return false;
  }
}

async function markTemplateResponded(messageRow) {
  try {
    const query = `
        UPDATE messages
        SET responded = true,
            responded_at = NOW(),
            read_status = 'read',
            read_timestamp = NOW()
        WHERE id = $1
      `;
    await pool.query(query, [messageRow.id]);
    console.log(`Marked message ${messageRow.id} as responded.`);
  } catch (error) {
    console.error("Failed to mark message as responded:", error.message);
  }
}

async function handleUserResponse(phoneNumber, userResponse, lastTemplateId, contact) {
  const response = userResponse.toLowerCase().trim();
  let nextTemplateId = null;
  let templateVariables = [];
  let pickup_status = null;
  let isIntendedResponse = false;

  console.log(
    `Handling response for template: ${lastTemplateId}, user said: ${userResponse}`
  );

  switch (lastTemplateId) {
    case "pickup_placed":
    case "pickup_scheduled":
    case "pickup_confirmation":
      if (response.includes("confirm") || response === "2") {
        nextTemplateId = "completed";
        templateVariables = ["Thank you for confirming!"];
        pickup_status = "confirmed";
        isIntendedResponse = true;
      } else if (response.includes("cancel") || response === "1") {
        nextTemplateId = "copy_of_cancelled";
        templateVariables = [
          "Pickup cancelled as requested",
          "var1",
          "var2",
          "var3",
        ];
        pickup_status = "cancelled";
        isIntendedResponse = true;
      } else if (
        response.includes(process.env.STRING1) ||
        response.includes(process.env.STRING2) ||
        response === "3"
      ) {
        pickup_status = "cs_required";
        isIntendedResponse = true;

        let agentId = null;

        const lastAgentRes = await pool.query(
          `SELECT agent_id
           FROM chat_sessions
           WHERE user_phone_number = $1
             AND status = 'CLOSED'
           ORDER BY updated_at DESC
           LIMIT 1`,
          [phoneNumber]
        );
        const lastAgentFromCallLogs = await pool.query(
          `SELECT agent_id
           FROM all_call_info
           WHERE (from_number = $1 OR to_number = $1)
             AND agent_id IS NOT NULL
           ORDER BY updated_time DESC
           LIMIT 1`,
          [phoneNumber]
        );
        const lastAgentFromCallRequest = await pool.query(
          `SELECT agent_id
           FROM call_request
           WHERE phone_number = $1
           ORDER BY updated_at DESC
           LIMIT 1`,
          [phoneNumber]
        );


        if (lastAgentRes.rowCount > 0) {
          const lastAgentId = lastAgentRes.rows[0].agent_id || lastAgentFromCallLogs.rows[0].agent_id || lastAgentFromCallRequest.rows[0].agent_id;

          const availableAgentRes = await pool.query(
            `SELECT ia.agent_id
             FROM interakt_agent ia
             JOIN agents a ON ia.agent_id = a.id
             WHERE ia.agent_id = $1
               AND ia.gone = 'off'
               AND a.role = 'AGENT'
             LIMIT 1`,
            [lastAgentId]
          );

          if (availableAgentRes.rowCount > 0) {
            agentId = availableAgentRes.rows[0].agent_id;
            console.log(`Reassigned last agent ${agentId} to user ${phoneNumber}`);
          }
        }

        if (!agentId) {
          const agentResult = await pool.query(
            `SELECT ia.agent_id
             FROM interakt_agent ia
             JOIN agents a ON ia.agent_id = a.id
             WHERE ia.gone = 'off'
               AND a.role = 'AGENT'
             ORDER BY ia.count ASC
             LIMIT 1`
          );

          if (agentResult.rowCount > 0) {
            agentId = agentResult.rows[0].agent_id;
            await pool.query(
              `UPDATE interakt_agent 
               SET count = count + 1, total = total + 1
               WHERE agent_id = $1`,
              [agentId]
            );
            console.log(`Assigned new agent ${agentId} to user ${phoneNumber}`);
          } else {
            console.warn(`No agents available to assign for ${phoneNumber}`);
          }
        }

        if (agentId) {
          const { rows } = await pool.query(
            `SELECT * FROM chat_sessions
             WHERE user_phone_number = $1
               AND status IN ('OPEN', 'ASSIGNED')
             LIMIT 1`,
            [phoneNumber]
          );

          const session = rows[0];
          let updatedSession;

          if (session) {
            if (session.status === "OPEN") {
              const result = await pool.query(
                `UPDATE chat_sessions
                 SET status = 'ASSIGNED',
                     agent_id = $1,
                     started_by = 'USER',
                     updated_at = NOW()
                 WHERE id = $2
                 RETURNING *`,
                [agentId, session.id]
              );
              updatedSession = result.rows[0];
            } else {
              updatedSession = session;
            }
          } else {
            const result = await pool.query(
              `INSERT INTO chat_sessions
                 (user_phone_number, whatsapp_number, agent_id,
                  start_time, start_date, status)
               VALUES ($1, $2, $3, NOW(), NOW(), 'ASSIGNED')
               RETURNING *`,
              [phoneNumber, contact, agentId]
            );
            updatedSession = result.rows[0];
          }

          await pool.query(
            `INSERT INTO interakt_users (phone_number, agent_id, status, last_updated_at)
             VALUES ($1, $2, $3, NOW())
             ON CONFLICT (phone_number)
             DO UPDATE SET agent_id = EXCLUDED.agent_id, status = $3, last_updated_at = NOW()`,
            [phoneNumber, agentId, "ASSIGNED"]
          );

          emit("new_user_assignment", {
            phoneNumber,
            agentId,
            sessionId: updatedSession.id,
            message: "User requested to talk to an executive",
            assignedAt: new Date().toISOString(),
          });


          console.log(`Assigned agent ${agentId} to user ${phoneNumber}`);
        } else {
          console.warn(`No agents available to assign for ${phoneNumber}`);
        }
      }
      break;

    case "scheduled_1":
      if (response.includes("confirm") || response === "1") {
        isIntendedResponse = true;
        pickup_status = "schedule_confirmed";
      } else if (response.includes("reschedule") || response === "2") {
        isIntendedResponse = true;
        pickup_status = "reschedule_requested";
      }
      break;

    default:
      console.log(`No auto-response logic for template: ${lastTemplateId}`);
      break;
  }

  if (isIntendedResponse) {
    await markTemplateAsChecked(phoneNumber, lastTemplateId);
    console.log(`User responded to template ${lastTemplateId} - timer stopped`);
  }

  if (nextTemplateId) {
    console.log(
      `Sending next template: ${nextTemplateId} with variables:`,
      templateVariables
    );
    const result = await sendTemplate(
      nextTemplateId,
      phoneNumber,
      templateVariables
    );
    if (result.success) {
      const messageDocId = await log_message(
        phoneNumber,
        `Template: ${nextTemplateId} sent`,
        "outgoing_template",
        nextTemplateId,
        result.messageId,
        "template",
        null,
        agentId
      );
      await createTemplateTrackingRecord(
        phoneNumber,
        nextTemplateId,
        templateVariables
      );
    } else {
      console.error(`Failed to send template ${nextTemplateId}:`, result.error);
    }
  }

  if (pickup_status) {
    await pool.query(
      `
          INSERT INTO spickups (
              phone_number, pickup_status, previous_template,
              next_template, user_response, updated_at
          ) VALUES ($1, $2, $3, $4, $5, NOW())
          `,
      [phoneNumber, pickup_status, lastTemplateId, nextTemplateId, userResponse]
    );
  }
}

async function handleDeliveryStatusWebhook(body) {
  const data = body?.data || body;
  const phoneNumber = data?.customer?.phone_number || data?.phone_number;
  const messageId = data?.message_id || data?.id;
  const deliveryStatus = data?.status || data?.message_status;
  const readStatus = data?.read_status;
  const failedReason = data?.error_message || data?.failure_reason;

  emit("user_delivery", {
    data,
    deliveryStatus,
    phoneNumber,
    messageId,
    assignedAt: new Date().toISOString(),
  });

  if (phoneNumber && deliveryStatus) {
    await updateMessageDeliveryStatus(
      messageId,
      phoneNumber,
      deliveryStatus,
      readStatus,
      failedReason
    );
    console.log(
      `Updated delivery status for ${phoneNumber}: ${deliveryStatus}`
    );
  }
}

async function updateMessageDeliveryStatus(
  messageId,
  phoneNumber,
  deliveryStatus,
  readStatus = null,
  failedReason = null
) {
  try {
    // Dynamic timestamp field
    const deliveryTimestampField = `${deliveryStatus.toLowerCase()}_timestamp`;

    let query = "";
    let values = [];

    // Try by messageId first
    if (messageId) {
      query = `
          UPDATE messages
          SET message_delivery_status = $1,
              ${deliveryTimestampField} = NOW(),
              read_status = COALESCE($2, read_status),
              read_timestamp = CASE WHEN $2 IS NOT NULL THEN NOW() ELSE read_timestamp END,
              failed_reason = COALESCE($3, failed_reason)
          WHERE message_id = $4
          RETURNING id
        `;
      values = [deliveryStatus, readStatus, failedReason, messageId];
    } else {
      // Fallback: get most recent outgoing message for phoneNumber
      const result = await pool.query(
        `
          SELECT id FROM messages
          WHERE phone_number = $1
            AND type IN ('outgoing_template', 'outgoing_text', 'outgoing_media')
          ORDER BY timestamp DESC
          LIMIT 1
        `,
        [phoneNumber]
      );

      if (result.rowCount === 0) {
        console.log(
          `No message found for ${phoneNumber} to update delivery status.`
        );
        return false;
      }

      const messageIdToUpdate = result.rows[0].id;

      query = `
          UPDATE messages
          SET message_delivery_status = $1,
              ${deliveryTimestampField} = NOW(),
              read_status = COALESCE($2, read_status),
              read_timestamp = CASE WHEN $2 IS NOT NULL THEN NOW() ELSE read_timestamp END,
              failed_reason = COALESCE($3, failed_reason)
          WHERE id = $4
        `;
      values = [deliveryStatus, readStatus, failedReason, messageIdToUpdate];
    }

    await pool.query(query, values);
    return true;
  } catch (error) {
    console.error(
      "Failed to update message delivery status in PostgreSQL:",
      error.message
    );
    return false;
  }
}

async function sendTextMessage(phoneNumber, text) {
  const payload = {
    countryCode: "+91",
    phoneNumber: phoneNumber.toString(),
    callbackData: "text-message",
    type: "Text",
    data: {
      message: text,
    },
  };

  try {
    const response = await axios.post(INTERAKT_API_URL, payload, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${ACCESS_TOKEN}`,
      },
    });

    console.log(`Text message sent successfully to ${phoneNumber}`);
    return {
      success: true,
      data: response.data,
      messageId: response.data?.message_id || response.data?.id || null,
    };
  } catch (err) {
    console.error(
      `Failed to send text message to ${phoneNumber}:`,
      err.response?.data || err.message
    );
    return { success: false, error: err.response?.data || err.message };
  }
}

const handleReassignAgent = async (req, res) => {
  const { phoneNumber, newAgentId } = req.body;

  if (!phoneNumber || !newAgentId) {
    return res
      .status(400)
      .json({ error: "phoneNumber and newAgentId are required" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const userRes = await client.query(
      `
        SELECT agent_id FROM interakt_users
        WHERE phone_number = $1
      `,
      [phoneNumber]
    );

    if (userRes.rowCount === 0) {
      throw new Error("User not found");
    }

    const currentAgentId = userRes.rows[0].agent_id;
    console.log(`Current agent for ${phoneNumber} is ${currentAgentId}`);

    if (!currentAgentId) {
      throw new Error("User does not have an assigned agent");
    }

    await client.query(
      `
        UPDATE interakt_agent
        SET count = count - 1
        WHERE agent_id = $1 
      `,
      [currentAgentId]
    );
    await client.query(
      ` 
UPDATE chat_sessions
SET agent_id = $1, updated_at = NOW()
WHERE user_phone_number = $2
  AND status IN ('OPEN', 'ASSIGNED');
      `,
      [newAgentId, phoneNumber]
    );

    await client.query(
      `
        UPDATE interakt_agent
        SET count = count + 1, total = total + 1
        WHERE agent_id = $1 AND gone = 'off'
      `,
      [newAgentId]
    );

    await client.query(
      `
        UPDATE interakt_users
        SET agent_id = $1, last_updated_at = NOW()
        WHERE phone_number = $2
      `,
      [newAgentId, phoneNumber]
    );

    // Add to user history
    await client.query(
      `
        INSERT INTO interakt_user_history (phone_number, agent_id, assigned_at)
        VALUES ($1, $2, NOW())
      `,
      [phoneNumber, newAgentId]
    );

    await client.query("COMMIT");

    emit("agent_reassigned", {
      phoneNumber,
      oldAgentId: currentAgentId,
      newAgentId,
      reassignedAt: new Date().toISOString(),
    });

    res.status(200).json({
      success: true,
      message: `Agent reassigned from ${currentAgentId} to ${newAgentId}`,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Agent reassignment failed:", error.message);
    res.status(500).json({ error: "Agent reassignment failed" });
  } finally {
    client.release();
  }
};

const handleCloseChat = async (req, res) => {
  const { phoneNumber, agentId } = req.body;
  if (!phoneNumber || !agentId) {
    return res
      .status(400)
      .json({ error: "phoneNumber and agentId are required" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const userRes = await client.query(
      `SELECT agent_id FROM interakt_users WHERE phone_number = $1`,
      [phoneNumber]
    );

    if (userRes.rowCount === 0) {
      throw new Error("User not found");
    }

    const currentAgentId = userRes.rows[0].agent_id;
    console.log(`Current agent for ${phoneNumber} is ${currentAgentId}`);
    console.log(`Attempting to close chat for agent ${agentId}`);

    await client.query(
      `
        UPDATE interakt_agent
        SET count = count - 1
        WHERE agent_id = $1 AND gone = 'off'
      `,
      [agentId]
    );

    await client.query(
      `
        UPDATE interakt_users
        SET status = 'CLOSED', agent_id = NULL, last_updated_at = NOW()
        WHERE phone_number = $1
      `,
      [phoneNumber]
    );

    await client.query(
      `
        UPDATE chat_sessions
        SET status = 'CLOSED',
            closed_time = NOW(),
            closed_date = CURRENT_DATE,
            updated_at = NOW()
        WHERE user_phone_number = $1
          AND status IN ('OPEN', 'ASSIGNED')
      `,
      [phoneNumber]
    );

    await client.query(
      `
        INSERT INTO interakt_user_history (phone_number, agent_id, assigned_at, action)
        VALUES ($1, $2, NOW(), 'chat_closed')
      `,
      [phoneNumber, agentId]
    );

    await client.query("COMMIT");


    emit("chat_closed", {
      phoneNumber,
      agentId,
      closedAt: new Date().toISOString(),
    });

    res.status(200).json({
      success: true,
      message: `Chat closed by agent ${agentId} for user ${phoneNumber}`,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Error closing chat:", error.message);
    res.status(500).json({ error: "Failed to close chat" });
  } finally {
    client.release();
  }
};


const handleSendText = async (req, res) => {
  try {
    const { phoneNumber, text, agentId } = req.body;

    if (!phoneNumber || !text || !agentId) {
      return res.status(400).json({
        success: false,
        message: "Missing phoneNumber or text or agentId",
      });
    }

    const result = await sendTextMessage(phoneNumber, text);

    if (result.success) {
      const messageDocId = await log_message(
        phoneNumber,
        text,
        "outgoing_text",
        null,
        result.messageId,
        null,
        "text",
        null,
        agentId
      );

      emit("text_sent", {
        phoneNumber,
        agentId,
        lastMessage: text,
        createdAt: new Date().toISOString(),
      });

      return res.status(200).json({
        success: true,
        message: "Text message sent successfully",
        data: result.data,
        messageDocId,
      });
    } else {
      return res.status(500).json({
        success: false,
        message: "Text message sending failed",
        error: result.error,
      });
    }
  } catch (error) {
    console.error("Send-text error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const handleSendImage = async (req, res) => {
  try {
    const { phoneNumber, imageUrl, caption, agentId } = req.body;

    if (!phoneNumber || !imageUrl || !agentId) {
      return res.status(400).json({
        success: false,
        message: "Missing phoneNumber or imageUrl or agentId",
      });
    }

    const result = await sendImageMessage(
      phoneNumber,
      imageUrl,
      caption || "",
      ACCESS_TOKEN
    );

    if (result.success) {
      const messageDocId = await log_message(
        phoneNumber,
        caption || "Image sent",
        "outgoing_media",
        null,
        result.messageId,
        imageUrl,
        "image",
        null,
        agentId
      );

      emit("image_sent", {
        phoneNumber,
        agentId,
        imageUrl,
        caption,
        sentAt: new Date().toISOString(),
      });

      return res.status(200).json({
        success: true,
        message: "Image message sent successfully",
        data: result.data,
        messageDocId,
      });
    } else {
      return res.status(500).json({
        success: false,
        message: "Image message sending failed",
        error: result.error,
      });
    }
  } catch (error) {
    console.error("Send-image error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const handleSendDocument = async (req, res) => {
  try {
    const { phoneNumber, documentUrl, fileName, caption, agentId } = req.body;

    if (!phoneNumber || !documentUrl || !fileName || !agentId) {
      return res.status(400).json({
        success: false,
        message: "Missing phoneNumber, documentUrl, fileName, or agentId",
      });
    }

    const result = await sendDocumentMessage(
      phoneNumber,
      documentUrl,
      fileName,
      caption || "",
      ACCESS_TOKEN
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
        agentId
      );

      emit("document_sent", {
        phoneNumber,
        agentId,
        documentUrl,
        fileName,
        caption,
        sentAt: new Date().toISOString(),
      });

      return res.status(200).json({
        success: true,
        message: "Document message sent successfully",
        data: result.data,
        messageDocId,
      });
    } else {
      return res.status(500).json({
        success: false,
        message: "Document message sending failed",
        error: result.error,
      });
    }
  } catch (error) {
    console.error("Send-document error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const handleSendAudio = async (req, res) => {
  try {
    const { phoneNumber, audioUrl, caption, agentId } = req.body;

    if (!phoneNumber || !audioUrl || !agentId) {
      return res.status(400).json({
        success: false,
        message: "Missing phoneNumber, audioUrl, caption, or agentId",
      });
    }

    const result = await sendAudioMessage(
      phoneNumber,
      audioUrl,
      caption || "",
      ACCESS_TOKEN
    );

    if (result.success) {
      const messageDocId = await log_message(
        phoneNumber,
        caption || "Audio sent",
        "outgoing_media",
        null,
        result.messageId,
        audioUrl,
        "audio",
        null,
        agentId
      );

      emit("audio_sent", {
        phoneNumber,
        agentId,
        audioUrl,
        caption,
        sentAt: new Date().toISOString(),
      });

      return res.status(200).json({
        success: true,
        message: "Audio message sent successfully",
        data: result.data,
        messageDocId,
      });
    } else {
      return res.status(500).json({
        success: false,
        message: "Audio message sending failed",
        error: result.error,
      });
    }
  } catch (error) {
    console.error("Send-audio error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const handleSendVideo = async (req, res) => {
  try {
    const { phoneNumber, videoUrl, caption, agentId } = req.body;

    if (!phoneNumber || !videoUrl || !agentId) {
      return res.status(400).json({
        success: false,
        message: "Missing phoneNumber, videoUrl, caption, or agentId",
      });
    }

    const result = await sendVideoMessage(
      phoneNumber,
      videoUrl,
      caption || "",
      ACCESS_TOKEN
    );

    if (result.success) {
      const messageDocId = await log_message(
        phoneNumber,
        caption || "Video sent",
        "outgoing_media",
        null,
        result.messageId,
        videoUrl,
        "video",
        null,
        agentId
      );

      emit("video_sent", {
        phoneNumber,
        agentId,
        videoUrl,
        caption,
        sentAt: new Date().toISOString(),
      });

      return res.status(200).json({
        success: true,
        message: "Video message sent successfully",
        data: result.data,
        messageDocId,
      });
    } else {
      return res.status(500).json({
        success: false,
        message: "Video message sending failed",
        error: result.error,
      });
    }
  } catch (error) {
    console.error("Send-video error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const handleTrackingPhone = async (req, res) => {
  try {
    const { phoneNumber } = req.params;

    const trackingQuery = `
        SELECT *
        FROM template_tracking
        WHERE phone_number = $1
        ORDER BY created_at DESC
        LIMIT 10
      `;
    const trackingResult = await pool.query(trackingQuery, [phoneNumber]);

    // Fetch latest 5 from scalls
    const scallsQuery = `
        SELECT *
        FROM scalls
        WHERE phone_number = $1
        ORDER BY moved_to_scalls_at DESC
        LIMIT 5
      `;
    const scallsResult = await pool.query(scallsQuery, [phoneNumber]);

    const trackingRecords = trackingResult.rows.map((row) => ({
      ...row,
      created_at: row.created_at?.toISOString() || null,
    }));

    const scallsRecords = scallsResult.rows.map((row) => ({
      ...row,
      moved_to_scalls_at: row.moved_to_scalls_at?.toISOString() || null,
    }));

    res.json({
      success: true,
      tracking: trackingRecords,
      scalls: scallsRecords,
    });
  } catch (error) {
    console.error("Error fetching tracking status:", error.message);
    res.status(500).json({
      success: false,
      message: "Error fetching tracking status",
      error: error.message,
    });
  }
};

const handleMessageStatusOfPhoneNo = async (req, res) => {
  try {
    const { phoneNumber } = req.params;
    const limit = parseInt(req.query.limit) || 10;

    const messagesResult = await pool.query(
      `
        SELECT *
        FROM messages
        WHERE phone_number = $1
        ORDER BY timestamp DESC
        LIMIT $2
      `,
      [phoneNumber, limit]
    );

    const messages = messagesResult.rows.map((row) => ({
      ...row,
      timestamp: row.timestamp?.toISOString() || null,
    }));

    const summary = {
      total: messages.length,
      delivered: messages.filter(
        (m) => m.message_delivery_status === "delivered"
      ).length,
      read: messages.filter((m) => m.read_status === "read").length,
      failed: messages.filter((m) => m.message_delivery_status === "failed")
        .length,
      not_read: messages.filter((m) => m.read_status === "not_read").length,
    };

    res.json({
      success: true,
      phoneNumber,
      messages,
      summary,
    });
  } catch (error) {
    console.error("Error fetching message status:", error.message);
    res.status(500).json({
      success: false,
      message: "Error fetching message status",
      error: error.message,
    });
  }
};

const handleMessage = async (req, res) => {
  const { phoneNumber, skip, limit } = req.query;

  if (!phoneNumber) {
    return res
      .status(400)
      .json({ success: false, message: "phoneNumber is required" });
  }

  const skipValue = parseInt(skip) || 0;
  const limitValue = Math.min(parseInt(limit) || 50, 200);

  try {
    const query = `
        SELECT *
        FROM messages
        WHERE phone_number = $1
        ORDER BY timestamp DESC
        OFFSET $2
        LIMIT $3
      `;

    const result = await pool.query(query, [
      phoneNumber,
      skipValue,
      limitValue,
    ]);

    const messages = result.rows.map((row) => ({
      ...row,
      timestamp: row.timestamp?.toISOString() || null,
    }));

    res.json({
      success: true,
      phoneNumber,
      count: messages.length,
      skip: skipValue,
      limit: limitValue,
      messages,
    });
  } catch (error) {
    console.error("Error fetching messages:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch messages",
      error: error.message,
    });
  }
};

const handleChat = async (req, res) => {
  const { agent_id, status, startDate, endDate, limit, skip } = req.query;
  const skipValue = parseInt(skip) || 0;
  const limitValue = Math.min(parseInt(limit) || 50, 200);

  if (!agent_id) {
    return res
      .status(400)
      .json({ success: false, message: "agent_id is required" });
  }

  try {
    const agentResult = await pool.query(
      `SELECT  role FROM agents WHERE id= $1`,
      [agent_id]
    );

    if (agentResult.rowCount === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Agent not found" });
    }

    const agent = agentResult.rows[0];
    const role = agent.role;

    const whereClauses = [];
    const values = [];
    let paramIndex = 1;

    if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
      whereClauses.push(`agent_id = $${paramIndex++}`);
      values.push(agent_id);
    }

    if (status) {
      whereClauses.push(`status = $${paramIndex++}`);
      values.push(status);
    }

    if (startDate && endDate) {
      const start = new Date(`${startDate}T00:00:00.000Z`);
      const end = new Date(`${endDate}T23:59:59.999Z`);

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid date format. Use YYYY-MM-DD",
        });
      }

      whereClauses.push(
        `last_updated_at >= $${paramIndex} AND last_updated_at <= $${paramIndex + 1}`
      );
      values.push(start.toISOString(), end.toISOString());
      paramIndex += 2;
    }

    const whereSQL =
      whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

    const countQuery = `SELECT COUNT(*) FROM interakt_users ${whereSQL}`;
    const countResult = await pool.query(countQuery, values);
    const totalCount = parseInt(countResult.rows[0].count, 10);

    const dataQuery = `
      SELECT phone_number, agent_id, status, last_message, last_updated_at, name
      FROM interakt_users
      ${whereSQL}
      ORDER BY last_updated_at DESC
      LIMIT $${paramIndex++} OFFSET $${paramIndex}
    `;
    const dataValues = [...values, limitValue, skipValue];

    const chatsResult = await pool.query(dataQuery, dataValues);

    res.json({
      success: true,
      role,
      totalCount,
      count: chatsResult.rowCount,
      chats: chatsResult.rows,
    });
  } catch (error) {
    console.error("Error fetching chats:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch chats",
      error: error.message,
    });
  }
};

const handleSearch = async (req, res) => {
  try {
    const searchText = req.query.query || req.query.text;
    const limit = parseInt(req.query.limit) || 20;
    const skip = parseInt(req.query.skip) || 0;

    if (!searchText) {
      return res
        .status(400)
        .json({ success: false, message: "Missing search query" });
    }

    const sql = `
      WITH filtered AS (
        SELECT *
        FROM messages
        WHERE message ILIKE $1 OR phone_number ILIKE $1
      ),
      ranked AS (
        SELECT *,
               ROW_NUMBER() OVER (PARTITION BY phone_number ORDER BY timestamp DESC) AS rn,
               COUNT(*) OVER (PARTITION BY phone_number) AS match_count
        FROM filtered
      )
      SELECT *
      FROM ranked
      WHERE rn = 1
      ORDER BY timestamp DESC
      LIMIT $2 OFFSET $3;
    `;

    const values = [`%${searchText}%`, limit, skip];
    const isPhoneNumber = /^\d+$/.test(searchText);
    const result = await pool.query(sql, values);

    const messages = result.rows.map((row) => ({
      phone_number: row.phone_number,
      last_message: row.message,
      last_updated_at: row.timestamp?.toISOString() || null,
      match_count: isPhoneNumber ? null : parseInt(row.match_count),
    }));

    res.json({
      success: true,
      total: messages.length,
      results: messages,
    });
  } catch (error) {
    console.error("Error in search-messages:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error during message search",
      error: error.message,
    });
  }
};

const handleChatAvailable = async (req, res) => {
  try {
    const { agent_id, gone } = req.body;

    if (!agent_id) {
      return res
        .status(400)
        .json({ success: false, message: "agent_id required" });
    }

    await pool.query(
      `UPDATE interakt_agent SET gone = $1 WHERE agent_id = $2`,
      [gone, agent_id]
    );

    return res.json({
      success: true,
      message: `Agent ${agent_id} marked as gone=${gone}`,
    });
  } catch (error) {
    console.error("Error marking agent gone=off:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to mark agent as gone=off",
      error: error.message,
    });
  }
};

const getTemplates = async (req, res) => {
  try {
    const { data } = await axios.get(
      "https://api.interakt.ai/v1/public/track/organization/templates?&approval_status=APPROVED",
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${ACCESS_TOKEN}`,
        },
      }
    );
    console.log(data);
    res.status(200).json({
      success: true,
      data: {
        templates: data.results.templates,
        count: data.count,
      },
      error: null,
    });
  } catch (error) {
    console.error(error);
  }
};

async function sendImageMessageLocal(phoneNumber, imageUrl, caption = "") {
  return await sendImageMessage(phoneNumber, imageUrl, caption, ACCESS_TOKEN);
}

module.exports = {
  removeFromScalls,
  log_message,
  markTemplateResponded,
  markTemplateAsChecked,
  sendTemplate,
  createTemplateTrackingRecord,
  sendImageMessageLocal,
  getTemplates,
  handleSendTemplate,
  handleWebhook,
  handleReassignAgent,
  handleCloseChat,
  handleSendText,
  handleSendImage,
  handleSendDocument,
  handleSendAudio,
  handleSendVideo,
  handleMessageStatusOfPhoneNo,
  handleTrackingPhone,
  getLastUnrespondedTemplate,
  handleMessage,
  handleChat,
  handleSearch,
  handleChatAvailable,
  handleUserResponse,
};
