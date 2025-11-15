const { emitEvent: emit } = require("../../websocket");
const db = require("../../db2");
const { generateUUID } = require("../../helper");
const { handleReassignAgent } = require("../interakt/interakt");

const handleCreateAgent = async (req, res) => {
  try {
    const { name, email, imageUrl, role } = req.body;

    let agent = await db.query(`SELECT * FROM agents WHERE email = $1`, [
      email,
    ]);
    let responseStatus = 200;

    if (agent.rowCount === 0) {
      const id = generateUUID();

      agent = await db.query(
        `INSERT INTO agents (id, name, email, image_url, role, mobile_number, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [id, name, email, imageUrl || null, role, "", new Date().toISOString()]
      );

      await db.query(
        `INSERT INTO interakt_agent (agent_id, gone, count, total, last_active_at) 
         VALUES ($1, $2, $3, $4, $5)`,
        [id, "off", 0, 0, null]
      );

      await db.query(
        `INSERT INTO exotel_agent (agent_id, incoming_available, outgoing_available, status, total, count, last_call_at) 
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [id, "on", "on", "available", 0, 0, null]
      );
      emit("user_created", { agent_id: id });
      responseStatus = 201;
    }

    return res
      .status(responseStatus)
      .json({ success: true, agent: agent.rows[0] });
  } catch (error) {
    console.error("Error creating agent:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to create agent",
      error: error.message,
    });
  }
};

const handleUpdateAgent = async (req, res) => {
  try {
    const id = req.params.id;
    const { name, role, phone } = req.body;

    const existingResult = await db.query(
      `SELECT * FROM agents WHERE id = $1`,
      [id]
    );

    if (existingResult.rowCount === 0) {
      return res.status(404).json({ error: "Agent not found." });
    }

    const existingUser = existingResult.rows[0];

    const updatedName = name ?? existingUser.name;
    const updatedRole = role ?? existingUser.role;
    const updatedPhone = phone ?? existingUser.phone;

    const updateResult = await db.query(
      `UPDATE agents
       SET name = $1, role = $2, mobile_number = $3
       WHERE id = $4
       RETURNING *`,
      [updatedName, updatedRole, updatedPhone, id]
    );

    emit("agent_updated", {
      agent_id: existingUser.id,
    });

    return res.status(200).json({
      success: true,
      agent: updateResult.rows[0],
      message: "Agent updated successfully",
    });
  } catch (error) {
    console.error("Error in handleUpdateAgent:", error.message);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

const handleGetAgent = async (req, res) => {
  console.log("handleGetAgent");
  const id = req.params.id;

  try {
    const query = `
      SELECT 
        a.id,
        a.name,
        a.email,
        a.image_url,
        a.role,
        a.mobile_number,
        ia.gone,
        ea.incoming_available,
        ea.outgoing_available
      FROM 
        agents a
      LEFT JOIN 
        interakt_agent ia 
      ON 
        a.id = ia.agent_id
      LEFT JOIN 
        exotel_agent ea 
      ON 
        a.id = ea.agent_id
      WHERE 
        a.id = $1
    `;

    const agent = await db.query(query, [id]);

    return res
      .status(200)
      .json({ success: true, agent: agent.rows[0] || null });
  } catch (error) {
    console.log("handleGetAgent error", error);
    console.error("Error fetching agent:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch agent",
      error: error.message,
    });
  }
};

const handleGetAllAgents = async (req, res) => {
  console.log("handleGetAllAgent");
  try {
    const query = `
      SELECT 
        a.id,
        a.name,
        a.email,
        a.image_url,
        a.role,
        a.mobile_number,
        ia.gone,
        ea.incoming_available,
        ea.outgoing_available
      FROM 
        agents a
      LEFT JOIN 
        interakt_agent ia 
      ON 
        a.id = ia.agent_id
      LEFT JOIN 
        exotel_agent ea 
      ON 
        a.id = ea.agent_id
    `;

    const agents = await db.query(query);
    return res.status(200).json({ success: true, agents: agents.rows });
  } catch (error) {
    console.error("Error fetching agents:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch agents",
      error: error.message,
    });
  }
};

const handleDeleteAgent = async (req, res) => {
  const id = req.params.id;

  try {
    const query = `
      DELETE FROM agents
      WHERE id = $1
    `;

    const result = await db.query(query, [id]);
    emit("agent_deleted", {
      agent_id: id,
    });
    return res.status(200).json({ success: true, agent: result.rows[0] });
  }
  catch (error) {
    console.error("Error deleting agent:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to delete agent",
      error: error.message,
    });

  }

};

const agentAbsent = async (req, res) => {
  const { agentId, count, agents, startDate, endDate } = req.body;
  if (!agentId || !count || !agents || !startDate || !endDate) {
    return res
      .status(400)
      .json({ success: false, message: "agentId, count, startDate, endDate and agents are required" });
  }
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `UPDATE exotel_agent
       SET incoming_available = 'off',
           outgoing_available = 'off',
           status = 'busy',
           count = 0
       WHERE agent_id = $1`,
      [agentId]
    );
    await client.query(
      `UPDATE interakt_agent
       SET gone = 'on'
       WHERE agent_id = $1`,
      [agentId]
    );
   
    const callsResult = await client.query(
      `SELECT * FROM call_request
       WHERE agent_id = $1
         AND date BETWEEN $2 AND $3
         AND (status = 'pending' OR status2 = 'pending' OR status3 = 'pending')
       LIMIT $4`,
      [agentId,startDate,endDate, count]
    );
    const callsToReassign = callsResult.rows;
    if (callsToReassign.length === 0) {
      await client.query("COMMIT");
      return res.status(200).json({ success: true, message: "No pending calls to reassign." });
    }
    const agentsResult = await client.query(
      `SELECT ea.agent_id
       FROM exotel_agent ea
       JOIN agents a ON ea.agent_id = a.id
       WHERE ea.outgoing_available = 'on'
         AND ea.agent_id = ANY($1)
         AND a.role = 'AGENT'`,
      [agents]
    );
    const availableAgents = agentsResult.rows.map(row => row.agent_id);
    if (availableAgents.length === 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({ success: false, message: "No available agents to reassign calls to." });
    }
    const phoneNumbersToUpdate = callsToReassign.map(call => call.phone_number);
    await client.query(
      `UPDATE call_request
       SET status = CASE WHEN status = 'pending' THEN 'reassigned' ELSE status END,
           status2 = CASE WHEN status2 = 'pending' THEN 'reassigned' ELSE status2 END,
           status3 = CASE WHEN status3 = 'pending' THEN 'reassigned' ELSE status3 END,
           updated_at = now()
       WHERE phone_number = ANY($1)`,
       [phoneNumbersToUpdate]
    );
    const newCallValues = [];
    const placeholders = [];
    let paramIndex = 1;
    callsToReassign.forEach((call, i) => {
      const newAgentId = availableAgents[i % availableAgents.length];
      const rowValues = [
        call.phone_number,
        call.type,
        new Date(),
        new Date(),
        new Date(),
        newAgentId,
        call.remarks,
        call.user_id,
        call.name,
        call.city,
        call.age,
        call.date,
        call.time,
        call.pincode,
        call.status === 'pending' ? 'pending' : 'not_attempted',
        call.status2 === 'pending' ? 'pending' : 'not_attempted',
        call.status3 === 'pending' ? 'pending' : 'not_attempted',
        call.reason,
        call.area,
      ];
      const rowPlaceholders = rowValues.map(() => `$${paramIndex++}`).join(', ');
      placeholders.push(`(${rowPlaceholders})`);
      newCallValues.push(...rowValues);
    });
    const insertQuery = `
      INSERT INTO call_request (
        phone_number, type, logged_at, created_at, updated_at,
        agent_id, remarks, user_id, name, city, age,
        date, time, pincode, status, status2, status3,
        reason, area
      ) VALUES ${placeholders.join(', ')}`;
    await client.query(insertQuery, newCallValues);
    const agentCallCounts = callsToReassign.reduce((acc, call, i) => {
      const agentId = availableAgents[i % availableAgents.length];
      acc[agentId] = (acc[agentId] || 0) + 1;
      return acc;
    }, {});
    for (const [agentId, numCalls] of Object.entries(agentCallCounts)) {
        await client.query(
            `UPDATE exotel_agent
             SET count = count + $1
             WHERE agent_id = $2`,
            [numCalls, agentId]
        );
    }
    await client.query("COMMIT");
    return res.status(200).json({
      success: true,
      message: `Reassigned ${callsToReassign.length} call requests to ${availableAgents.length} agents.`,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Error in agentAbsent reassignment:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to reassign agent calls due to a server error.",
      error: error.message,
    });
  } finally {
    client.release();
  }
};
module.exports = {
  handleCreateAgent,
  handleGetAgent,
  handleGetAllAgents,
  handleUpdateAgent,
  handleDeleteAgent,
  agentAbsent,
};
