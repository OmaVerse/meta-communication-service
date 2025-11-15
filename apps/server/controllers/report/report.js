const db = require("../../db2");

const generateReport = async (req, res) => {
  try {
    const { startDate, endDate, agentId, groupId } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ success: false, error: "Missing start or end date" });
    }
    console.log(startDate, endDate, agentId, groupId);

    let params = [startDate, endDate];
    let callAgentFilter = "";
    let chatAgentFilter = "";

    if (agentId) {
      params.push(agentId);
      const agentParamIndex = `$${params.length}`;
      callAgentFilter = `AND agent_id = ${agentParamIndex}`;
      chatAgentFilter = `AND agent_id = ${agentParamIndex}`;
    } else if (groupId) {
      const groupAgentsQuery = `SELECT agent_id FROM group_agent WHERE group_id = $1`;
      const groupAgentsResult = await db.query(groupAgentsQuery, [groupId]);
      const agentIds = groupAgentsResult.rows.map((row) => row.agent_id);

      if (agentIds.length > 0) {
        const placeholders = agentIds.map((_, i) => `$${params.length + i + 1}`).join(", ");
        callAgentFilter = `AND agent_id IN (${placeholders})`;
        chatAgentFilter = `AND agent_id IN (${placeholders})`;
        params.push(...agentIds);
      } else {
        callAgentFilter = "AND 1 = 0";
        chatAgentFilter = "AND 1 = 0";
      }
    }
    const callQuery = `
      SELECT 
        status,
        COUNT(*) AS total_count,
        'call_request' AS source
      FROM call_request
      WHERE date BETWEEN $1 AND $2
      ${callAgentFilter}
      GROUP BY status
    `;

    const callResult = await db.query(callQuery, params);

    const exotelData = {};
    callResult.rows.forEach((row) => {
      exotelData[row.status] = parseInt(row.total_count, 10);
    });

    const chatQuery = `
      SELECT
        start_date AS date,
        CASE 
          WHEN status = 'CLOSED' AND DATE(start_date) = DATE(closed_date) THEN 'closed'
          WHEN status = 'CLOSED' AND DATE(start_date) <> DATE(closed_date) THEN 'delayed'
          ELSE LOWER(status::text)
        END AS status_group,
        COUNT(*) AS total_count
      FROM chat_sessions
      WHERE start_date BETWEEN $1 AND $2
      ${chatAgentFilter}
      GROUP BY start_date, status_group
      ORDER BY start_date;
    `;
    const chatResult = await db.query(chatQuery, params);

    const grouped = {};
    chatResult.rows.forEach((row) => {
      const date = row.date.toISOString().split("T")[0];
      if (!grouped[date]) {
        grouped[date] = { date, open: 0, assigned: 0, closed: 0, delayed: 0 };
      }
      const status = row.status_group.toLowerCase();
      if (status === "open") grouped[date].open = parseInt(row.total_count, 10);
      if (status === "assigned") grouped[date].assigned = parseInt(row.total_count, 10);
      if (status === "closed") grouped[date].closed = parseInt(row.total_count, 10);
      if (status === "delayed") grouped[date].delayed = parseInt(row.total_count, 10);
    });
    const interaktData = Object.values(grouped);
    
    return res.status(200).json({
      success: true,
      data: {
        calls: exotelData,
        chats: interaktData,
      },
    });
  } catch (error) {
    console.error("Error generating report:", error);
    return res.status(500).json({ success: false, error: "Internal Server Error" });
  }
};

module.exports = { generateReport };