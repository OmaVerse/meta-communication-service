const db = require("../../db2");

async function ensureChatSession({ agentId, phoneNumber, fromPhone }) {
  const { rows } = await db.query(
    `SELECT * FROM chat_sessions
     WHERE user_phone_number = $1
       AND whatsapp_number = $2
       AND status IN ('OPEN', 'ASSIGNED')
     LIMIT 1`,
    [phoneNumber, fromPhone]
  );

  const existingSession = rows[0];

  if (existingSession) {
    if (existingSession.status === "OPEN") {
      const result = await db.query(
        `UPDATE chat_sessions
         SET status = 'ASSIGNED',
             agent_id = $1,
             updated_at = NOW()
         WHERE id = $2
         RETURNING *`,
        [agentId, existingSession.id]
      );
      return result.rows[0];
    }
    return existingSession;
  }

  const result = await db.query(
    `INSERT INTO chat_sessions
       (user_phone_number, whatsapp_number, agent_id,
        start_time, start_date, status, started_by)
     VALUES ($1, $2, $3, NOW(), NOW()::DATE, 'ASSIGNED', 'AGENT')
     RETURNING *`,
    [phoneNumber, fromPhone, agentId]
  );
  return result.rows[0];
}
async function closeChatSession({ phoneNumber, fromPhone, closedBy = "AGENT" }) {
  const { rows } = await db.query(
    `SELECT * FROM chat_sessions
     WHERE user_phone_number = $1
       AND whatsapp_number = $2
       AND status IN ('OPEN'::"ChatStatus", 'ASSIGNED'::"ChatStatus")
     LIMIT 1`,
    [phoneNumber, fromPhone]
  );

  const session = rows[0];
  if (!session) return null;

  const result = await db.query(
    `UPDATE chat_sessions
     SET closed_time = NOW(),
         closed_date = NOW()::DATE,
         status = 'CLOSED'::"ChatStatus",
         closed_by = $2::"ClosedBy",
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [session.id, closedBy]
  );

  return result.rows[0];
}

async function ensureUserChatSession({ phoneNumber, fromPhone }) {
  const { rows } = await db.query(
    `SELECT * FROM chat_sessions
     WHERE user_phone_number = $1
       AND whatsapp_number = $2
       AND status IN ('OPEN', 'ASSIGNED')
     LIMIT 1`,
    [phoneNumber, fromPhone]
  );

  const existingSession = rows[0];
  if (existingSession) return existingSession;

  const result = await db.query(
    `INSERT INTO chat_sessions
       (user_phone_number, whatsapp_number, agent_id,
        start_time, start_date, status, started_by)
     VALUES ($1, $2, NULL, NOW(), NOW()::DATE, 'OPEN', 'USER')
     RETURNING *`,
    [phoneNumber, fromPhone]
  );

  return result.rows[0];
}

module.exports = {
  ensureChatSession,
  closeChatSession,
  ensureUserChatSession,
};
