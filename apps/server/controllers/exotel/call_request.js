const db = require("../../db2");
const { outgoingCall } = require("./exotel");
const {getCurrentIST} = require("./ISThelper")

const getAreaFromPincode = (pincode) => {
  const pin = Number(pincode);
  if (pin >= 110001 && pin <= 110098) return "delhi";
  if (pin >= 121001 && pin <= 123506) return "haryana";
  if (pin >= 201001 && pin <= 245304) return "up";
  return null;
};

const CallRequestController = {
  async createCallRequest(req, res) {
    try {
      const {
        phoneNumber,
        type,
        loggedAt,
        agentId,
        id: userId,
        remarks,
        name,
        city,
        age,
        date,
        time,
        pincode,
        status,
        status2,
        status3,
        reason,
        groupName,
        pickupId
      } = req.body;

      let area = getAreaFromPincode(pincode) || "NO";
      if (pincode === "") {
        area = "no_pincode";
      }

      const newAgentId = await outgoingCall({
        phoneNumber,
        type,
        loggedAt,
        agentId,
        remarks,
        userId,
        name,
        city,
        age,
        date,
        time,
        pincode,
        status,
        status2,
        status3,
        reason,
        groupName,
        pickupId
      });

      console.log(
        "Outgoing call triggered from createCallRequest, agentId:",
        newAgentId
      );

      const result = await db.query(
        `
        INSERT INTO call_request (
          phone_number,
          type,
          logged_at,
          created_at,
          updated_at,
          agent_id,
          remarks,
          user_id,
          name,
          city,
          age,
          date,
          time,
          pincode,
          status,
          status2,
          status3,
          reason,
          area,
          pickup_id

        )
        VALUES (
          $1, $2, $3, now(), now(), $4, $5, $6, $7, $8, $9, $10,
          $11, $12, $13, $14, $15, $16, $17, $18
        )
        RETURNING *
        `,
        [
          phoneNumber,
          type,
          loggedAt || getCurrentIST().date,
          newAgentId || "",
          remarks || "",
          userId || "",
          name || "",
          city || "",
          age || "",
          date || getCurrentIST().date,
          time || getCurrentIST().time,
          pincode || "",
          status || "",
          status2 || "",
          status3 || "",
          reason || "",
          area || "NO",
          pickupId || ""
        ]
      );

      return res.status(201).json({
        success: true,
        data: result.rows[0],
      });
    } catch (error) {
      console.error("Error creating call request:", error);
      return res
        .status(500)
        .json({ error: "Internal server error, " + error.message });
    }
  },

  async bulkCreateCallRequests(req, res) {
    try {
      const callRequests = req.body;

      if (!Array.isArray(callRequests) || callRequests.length === 0) {
        return res
          .status(400)
          .json({ error: "Request body must be a non-empty array of call requests" });
      }

      for (const [index, call] of callRequests.entries()) {
        const { phoneNumber, type, loggedAt } = call;
        if (!phoneNumber || !type || !loggedAt) {
          return res.status(400).json({
            error: `phoneNumber, type, and loggedAt are required at index ${index}`,
          });
        }
      }

      const values = [];
      const placeholders = [];

      callRequests.forEach((call, i) => {
        const idx = i * 18;
        const area = getAreaFromPincode(call.pincode) || "NO";

        placeholders.push(
          `($${idx + 1}, $${idx + 2}, $${idx + 3}, now(), now(), $${idx + 4}, $${idx + 5}, $${idx + 6}, $${idx + 7}, $${idx + 8}, $${idx + 9}, $${idx + 10}, $${idx + 11}, $${idx + 12}, $${idx + 13}, $${idx + 14}, $${idx + 15}, $${idx + 16}, $${idx + 17}, $${idx + 18})`
        );

        values.push(
          call.phoneNumber,
          call.type,
          call.loggedAt,
          call.agentId || null,
          call.remarks || null,
          call.id || null,
          call.name || null,
          call.city || null,
          call.age || null,
          call.date || null,
          call.time || null,
          call.pincode || null,
          call.status || null,
          call.status2 || null,
          call.status3 || null,
          call.reason || null,
          area,
        );
      });

      const query = `
        INSERT INTO call_request (
          phone_number,
          type,
          logged_at,
          created_at,
          updated_at,
          agent_id,
          remarks,
          user_id,
          name,
          city,
          age,
          date,
          time,
          pincode,
          status,
          status2,
          status3,
          reason,
          area,
        ) VALUES ${placeholders.join(", ")}
        RETURNING *
      `;

      const result = await db.query(query, values);

      return res.status(201).json({
        success: true,
        inserted: result.rowCount,
        data: result.rows,
      });
    } catch (error) {
      console.error("Error in bulk creating call requests:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  },

  async getCallRequests(req, res) {
    try {
      const {
        startDate,
        endDate,
        agentId,
        area,
        type,
        status,
        status2,
        status3,
        skip = 0,
        limit = 50,
        phoneNumber,
      } = req.query;

      let baseWhere = "";
      const whereClauses = [];
      const values = [];
      let index = 1;

      if (phoneNumber) {
        whereClauses.push(`phone_number ILIKE $${index}`);
        values.push(`%${phoneNumber}%`);
        index++;
      } else {
        if (startDate) {
          whereClauses.push(`date >= $${index}`);
          values.push(startDate);
          index++;
        }
        if (endDate) {
          whereClauses.push(`date <= $${index}`);
          values.push(endDate);
          index++;
        }
        if (status) {
          whereClauses.push(`status ILIKE $${index}`);
          values.push(`%${status}%`);
          index++;
        }
        if (status2) {
          whereClauses.push(`status2 ILIKE $${index}`);
          values.push(`%${status2}%`);
          index++;
        }
        if (status3) {
          whereClauses.push(`status3 ILIKE $${index}`);
          values.push(`%${status3}%`);
          index++;
        }
        if (type) {
          whereClauses.push(`type ILIKE $${index}`);
          values.push(`%${type}%`);
          index++;
        }
        if (agentId) {
          whereClauses.push(`agent_id = $${index}`);
          values.push(agentId);
          index++;
        }
        if (area) {
          const areas = area.split(",").map((a) => a.trim()).filter(Boolean);
          if (areas.length > 0) {
            const placeholders = areas.map(() => `$${index++}`);
            whereClauses.push(`area IN (${placeholders.join(", ")})`);
            values.push(...areas);
          }
        }
      }

      if (whereClauses.length > 0) {
        baseWhere = "WHERE " + whereClauses.join(" AND ");
      }

      const countQuery = `SELECT COUNT(*) FROM call_request ${baseWhere}`;
      const countResult = await db.query(countQuery, values);
      const totalCount = parseInt(countResult.rows[0].count, 10);

      const paginatedQuery = `
        SELECT * FROM call_request
        ${baseWhere}
        ORDER BY created_at DESC
        LIMIT $${index++} OFFSET $${index}
      `;
      const paginatedValues = [...values, parseInt(limit), parseInt(skip)];
      const result = await db.query(paginatedQuery, paginatedValues);

      return res.json({
        success: true,
        total: totalCount,
        data: result.rows,
      });
    } catch (error) {
      console.error("Error fetching call requests:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  },

  async updateCallRequest(req, res) {
    try {
      const { id } = req.params;
      const {
        remarks,
        agentId,
        date,
        time,
        pincode,
        status,
        status2,
        status3,
        reason,
      } = req.body;

      if (!id) {
        return res.status(400).json({ error: "id param is required" });
      }

      const result = await db.query(
        `
        UPDATE call_request
        SET
          remarks   = COALESCE($1, remarks),
          agent_id  = COALESCE($2, agent_id),
          date      = COALESCE($3, date),
          time      = COALESCE($4, time),
          pincode   = COALESCE($5, pincode),
          status    = COALESCE($6, status),
          status2   = COALESCE($7, status2),
          status3   = COALESCE($8, status3),
          reason    = COALESCE($9, reason),
          updated_at = now()
        WHERE id = $10
        RETURNING *
        `,
        [
          remarks || null,
          agentId || null,
          date || null,
          time || null,
          pincode || null,
          status || null,
          status2 || null,
          status3 || null,
          reason || null,
          id,
        ]
      );

      if (result.rowCount === 0) {
        return res.status(404).json({ error: "Call request not found" });
      }

      return res.json({
        success: true,
        data: result.rows[0],
      });
    } catch (error) {
      console.error("Error updating call request:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  },
  async updateCallRequestByDateAndPhone(req, res) {
  try {
    const { date, phoneNumber } = req.params;
    const {
      remarks,
      agentId,
      time,
      pincode,
      status,
      status2,
      status3,
      reason,
    } = req.body;

  
    if (!date || !phoneNumber) {
      return res.status(400).json({ 
        error: "date and phoneNumber params are required" 
      });
    }

    const updates = [];
    const values = [];
    let index = 1;

    if (remarks !== undefined) {
      updates.push(`remarks = $${index++}`);
      values.push(remarks);
    }
    if (agentId !== undefined) {
      updates.push(`agent_id = $${index++}`);
      values.push(agentId);
    }
    if (time !== undefined) {
      updates.push(`time = $${index++}`);
      values.push(time);
    }
    if (pincode !== undefined) {
      updates.push(`pincode = $${index++}`);
      values.push(pincode);
      
      const area = getAreaFromPincode(pincode) || "NO";
      updates.push(`area = $${index++}`);
      values.push(area);
    }
    if (status !== undefined) {
      updates.push(`status = $${index++}`);
      values.push(status);
    }
    if (status2 !== undefined) {
      updates.push(`status2 = $${index++}`);
      values.push(status2);
    }
    if (status3 !== undefined) {
      updates.push(`status3 = $${index++}`);
      values.push(status3);
    }
    if (reason !== undefined) {
      updates.push(`reason = $${index++}`);
      values.push(reason);
    }

    updates.push(`updated_at = now()`);

    if (updates.length === 1) { 
      return res.status(400).json({ 
        error: "No fields provided to update" 
      });
    }

    values.push(date);
    values.push(phoneNumber);

    const query = `
      UPDATE call_request
      SET ${updates.join(", ")}
      WHERE date = $${index++} AND phone_number = $${index}
      RETURNING *
    `;

    const result = await db.query(query, values);

    if (result.rowCount === 0) {
      return res.status(404).json({ 
        error: "No call requests found for the given date and phone number" 
      });
    }

    return res.json({
      success: true,
      updated: result.rowCount,
      data: result.rows,
    });
  } catch (error) {
    console.error("Error updating call requests by date and phone:", error);
    return res.status(500).json({ 
      error: "Internal server error", 
      message: error.message 
    });
  }
},
};

module.exports = CallRequestController;
