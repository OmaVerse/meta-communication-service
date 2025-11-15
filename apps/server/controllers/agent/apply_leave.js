const db = require("../../db2");

const applyLeave = async (req, res) => {
  try {
    const { from, to, agentId, reason } = req.body;

    if (!from || !to || !agentId || !reason) {
      return res
        .status(400)
        .json({ success: false, message: "Missing required fields" });
    }
    const noOfDays =
      Math.ceil(
        (new Date(to).getTime() - new Date(from).getTime()) /
          (1000 * 60 * 60 * 24)
      ) + 1;

    await db.query("BEGIN");

    const leave = await db.query(
        `INSERT INTO "leave" (agent_id, reason, no_of_days, days_left, "from", "to", applied_at)
         VALUES ($1, $2, $3, $3, $4, $5, $6)
         RETURNING *`,
        [agentId, reason, noOfDays, from, to, new Date().toISOString()]
      );

    await db.query(
      `UPDATE exotel_agent
       SET incoming_available = $1,
           outgoing_available = $2
       WHERE agent_id = $3`,
      ["off", "off", agentId]
    );
    
    await db.query(
      `UPDATE interakt_agent
       SET gone = $1
       WHERE agent_id = $2`,
      ["on", agentId]
    );

    await db.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "Leave applied successfully",
      leave: leave.rows[0],
    });
  } catch (error) {
    await db.query("ROLLBACK");
    console.error("Error applying leave:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to apply leave",
      error: error.message,
    });
  }
};

module.exports = { applyLeave };
