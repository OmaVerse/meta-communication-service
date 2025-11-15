const ACTIVE_USERS_COLLECTION = "interaktUsers";
const SCALLS_COLLECTION = "Scalls";
const pool = require("./db2");
const { emitEvent } = require("./websocket");

async function upsertActiveUser(phoneNumber, lastMessage, type) {
  try {
    const now = new Date().toISOString();

    const query = `
      INSERT INTO interakt_users (phone_number, last_message, type, last_updated_at)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (phone_number)
      DO UPDATE SET
        last_message = EXCLUDED.last_message,
        type = EXCLUDED.type,
        last_updated_at = EXCLUDED.last_updated_at
    `;

    const values = [phoneNumber, lastMessage, type, now];
    await pool.query(query, values);

    console.log(`[ActiveUsers] Upserted: ${phoneNumber}`);
  } catch (error) {
    console.error("Failed to upsert active user in PostgreSQL:", error.message);
  }
}

async function moveToScalls(userData, reason = "no_response_10_minutes") {
  const now = new Date();

  await pool.query(
    `
    INSERT INTO scalls (
      phone_number, agent_id, status, last_message, last_updated_at,
      moved_to_scalls_at, reason
    ) VALUES ($1, $2, $3, $4, $5, $6, $7)
  `,
    [
      userData.phone_number,
      userData.agent_id || null,
      userData.status || null,
      userData.last_message || null,
      userData.last_updated_at,
      now,
      reason,
    ],
  );

  console.log(
    `[Scalls] Moved user ${userData.phone_number} for reason: ${reason}`,
  );
}

async function processInactiveUsers(thresholdMinutes = 10) {
  try {
    const result = await pool.query(`SELECT * FROM interakt_users`);
    if (result.rowCount === 0) {
      console.log("[Checker] No active users found");
      return;
    }

    const now = Date.now();
    let moves = 0;

    for (const row of result.rows) {
      const lastUpdated = new Date(row.last_updated_at).getTime();
      const minutesElapsed = (now - lastUpdated) / (1000 * 60);

      if (minutesElapsed >= thresholdMinutes) {
        await moveToScalls(row);
        emitEvent("chat_closed", {
          phoneNumber: row.phone_number,
          agentId: row.agent_id || null,
          closedAt: new Date().toISOString(),
        });
        await pool.query(
          `UPDATE interakt_users SET status = 'inactive' WHERE phone_number = $1`,
          [row.phone_number],
        );
        console.log(
          `[Checker] User ${row.phone_number} inactive for ${minutesElapsed.toFixed(1)} mins`,
        );
        moves++;
      }
    }

    if (moves > 0) {
      console.log(`[Checker] Moved ${moves} inactive users to Scalls`);
    } else {
      console.log("[Checker] No users exceeded inactivity threshold");
    }
  } catch (error) {
    console.error("Error processing inactive users:", error.message);
  }
}

async function removeFromActiveUsers(phoneNumber) {
  try {
    await pool.query(
      `
      UPDATE interakt_users
      SET status = 'inactive'
      WHERE phone_number = $1
    `,
      [phoneNumber],
    );

    console.log(`[ActiveUsers] Marked as inactive: ${phoneNumber}`);
  } catch (error) {
    console.error(`Failed to mark ${phoneNumber} inactive:`, error.message);
  }
}

async function removeFromScalls(phoneNumber) {
  try {
    const result = await pool.query(
      `
      DELETE FROM scalls
      WHERE phone_number = $1
      RETURNING id
    `,
      [phoneNumber],
    );

    if (result.rowCount > 0) {
      console.log(
        `[Scalls] Removed ${result.rowCount} entries for ${phoneNumber}`,
      );
    } else {
      console.log(`[Scalls] No entries found for ${phoneNumber}`);
    }
  } catch (error) {
    console.error(
      `Failed to remove from Scalls for ${phoneNumber}:`,
      error.message,
    );
  }
}

module.exports = {
  upsertActiveUser,
  removeFromActiveUsers,
  moveToScalls,
  removeFromScalls,
  processInactiveUsers,
};
