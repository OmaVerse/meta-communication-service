const db = require("../db2");
const cron = require("node-cron");

function startLeaveJob() {

cron.schedule("0 0 * * *", async () => {
  console.log("Running midnight job to decrement leave days...");

  try {
    await db.query("BEGIN");

    await db.query(
      `UPDATE leave
       SET days_left = days_left - 1
       WHERE days_left > 0`
    );

    const finishedLeaves = await db.query(
      `SELECT agent_id FROM leave
       WHERE days_left = 0`
    );

    for (let row of finishedLeaves.rows) {
      const agentId = row.agent_id;

      await db.query(
        `UPDATE interakt_agent
         SET gone = 'off'
         WHERE agent_id = $1`,
        [agentId]
      );

      await db.query(
        `UPDATE exotel_agent
         SET incoming_available = 'on',
             outgoing_available = 'on'
         WHERE agent_id = $1`,
        [agentId]
      );
    }

    await db.query("COMMIT");
    console.log("Midnight job completed.");
  } catch (error) {
    await db.query("ROLLBACK");
    console.error("Error in midnight job:", error);
  }
});

cron.schedule("0 19 * * *", async () => {
  console.log("Running 7 PM job...");

  try {
    await db.query("BEGIN");

    const today = new Date().toISOString().split("T")[0];

    const tomorrowLeaves = await db.query(
      `SELECT agent_id FROM leave
       WHERE "from" = $1`,
      [today]
    );

    for (let row of tomorrowLeaves.rows) {
      const agentId = row.agent_id;

      await db.query(
        `UPDATE interakt_agent
         SET gone = 'on'
         WHERE agent_id = $1`,
        [agentId]
      );

      await db.query(
        `UPDATE exotel_agent
         SET incoming_available = 'off',
             outgoing_available = 'off'
         WHERE agent_id = $1`,
        [agentId]
      );
    }

    const endingLeaves = await db.query(
      `SELECT agent_id FROM leave
       WHERE "to" = $1`,
      [today]
    );

    for (let row of endingLeaves.rows) {
      const agentId = row.agent_id;

      await db.query(
        `UPDATE interakt_agent
         SET gone = 'off'
         WHERE agent_id = $1`,
        [agentId]
      );

      await db.query(
        `UPDATE exotel_agent
         SET incoming_available = 'on',
             outgoing_available = 'on'
         WHERE agent_id = $1`,
        [agentId]
      );
    }

    await db.query("COMMIT");
    console.log("7 PM job completed.");
  } catch (error) {
    await db.query("ROLLBACK");
    console.error("Error in 7 PM job:", error);
  }
});
}

module.exports = { startLeaveJob };

