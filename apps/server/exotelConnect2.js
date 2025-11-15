const axios = require("axios");
const db = require("./db2");

class ExotelConnect {
  constructor() {
    this.apiKey = process.env.EXOTEL_API_KEY;
    this.apiToken = process.env.EXOTEL_API_TOKEN;
    this.subdomain = process.env.EXOTEL_SUBDOMAIN;
    this.sid = process.env.EXOTEL_SID;
    this.callerId = process.env.EXOTEL_CALLERID;

    if (!this.apiKey || !this.apiToken || !this.subdomain || !this.sid) {
      throw new Error("Missing required exotel env variables");
    }
  }

  getAuthHeader() {
    return `Basic ${Buffer.from(`${this.apiKey}:${this.apiToken}`).toString("base64")}`;
  }

  parseDuration(duration) {
    const parsed = parseInt(duration);
    return isNaN(parsed) ? 0 : parsed;
  }

  async createConnect2Call(fromNumber, toNumber, callbackUrl = null) {
    const url = `https://${this.subdomain}/v1/Accounts/${this.sid}/Calls/connect.json`;

    const formData = new URLSearchParams({
      From: fromNumber,
      To: toNumber,
      CallerId: this.callerId,
      TimeLimit: "3600",
      TimeOut: "30",
      Recording: "true",
    });

    if (callbackUrl) {
      formData.append("StatusCallback", callbackUrl);
      formData.append("StatusCallbackMethod", "POST");
      formData.append(
        "StatusCallbackEvent",
        "initiated,ringing,answered,completed",
      );
    }

    try {
      const response = await axios.post(url, formData, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: this.getAuthHeader(),
        },
      });

      const callData = response.data?.Call || response.data;
      await this.storeConnect2CallRequest(callData, fromNumber, toNumber);

      return {
        success: true,
        callSid: callData.Sid || callData.sid,
        data: callData,
      };
    } catch (error) {
      console.error("Error creating Connect2Call:", error);
      await this.storeConnect2CallRequest(
        { error: error.message, status: "failed" },
        fromNumber,
        toNumber,
      );
      throw error;
    }
  }

  async storeConnect2CallRequest(callData, fromNumber, toNumber) {
    const query = `
      INSERT INTO connect2call_requests (
        call_sid, from_number, to_number, caller_id, status, direction, 
        date_created, date_updated, start_time, end_time, duration, price, 
        price_unit, answered_by, forwarded_from, caller_name, uri, account_sid, 
        error_code, error_message, created_at, original_response
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)
    `;

    const values = [
      callData.Sid || callData.sid || null,
      fromNumber,
      toNumber,
      this.callerId,
      callData.Status || callData.status || "initiated",
      callData.Direction || callData.direction || "outbound-api",
      callData.DateCreated || callData.date_created || new Date().toISOString(),
      callData.DateUpdated || callData.date_updated || new Date().toISOString(),
      callData.StartTime || callData.start_time || null,
      callData.EndTime || callData.end_time || null,
      this.parseDuration(callData.Duration || callData.duration),
      parseFloat(callData.Price || callData.price || 0),
      callData.PriceUnit || callData.price_unit || "USD",
      callData.AnsweredBy || callData.answered_by || null,
      callData.ForwardedFrom || callData.forwarded_from || null,
      callData.CallerName || callData.caller_name || null,
      callData.Uri || callData.uri || null,
      callData.AccountSid || callData.account_sid || this.sid,
      callData.error_code || null,
      callData.error || callData.error_message || null,
      new Date(),
      JSON.stringify(callData),
    ];

    try {
      await db.query(query, values);
      console.log("Connect2Call request stored successfully.");
    } catch (error) {
      console.error("Error storing Connect2Call request:", error);
      throw error;
    }
  }

  async handleConnect2CallCallback(callbackData) {
    try {
      console.log("Webhook callback received:", callbackData);

      if (!callbackData || Object.keys(callbackData).length === 0) {
        throw new Error("No callback data received");
      }

      const callSid =
        callbackData.CallSid ||
        callbackData.call_sid ||
        callbackData.Sid ||
        callbackData.sid;
      if (!callSid) {
        throw new Error("CallSid not found in webhook payload");
      }

      const result = await db.query(
        `SELECT agent_id from all_call_info WHERE sid = $1 LIMIT 1`,
        [callSid],
      );

      if (result.rows.length === 0) {
        console.log(`No agent found for CallSid: ${callSid}`);
      }

      const existingAgentId = result.rows[0]?.agent_id || null;

      await db.query(
        `UPDATE exotel_agent SET status = 'available', updated_at = NOW() WHERE id = $1`,
        [existingAgentId],
      );
      // Store callback log
      await db.query(
        `
        INSERT INTO connect2call_status_logs (call_sid, received_at, callback_data)
        VALUES ($1, $2, $3)
      `,
        [callSid, new Date(), JSON.stringify(callbackData)],
      );

      await this.updateConnect2CallStatus(callSid, callbackData);

      const status = (
        callbackData.CallStatus ||
        callbackData.status ||
        ""
      ).toLowerCase();
      if (status === "completed") {
        console.log("Status is completed. Triggering v2 fetch...");
        await this.fetchAndUpdateCallDetails(callSid);
      }

      return { success: true, message: "Callback processed successfully" };
    } catch (error) {
      console.error("Error processing webhook:", error);

      await db.query(
        `
        INSERT INTO connect2call_callback_errors (error_message, callback_data, timestamp)
        VALUES ($1, $2, $3)
      `,
        [error.message, JSON.stringify(callbackData), new Date()],
      );

      throw error;
    }
  }

  async updateConnect2CallStatus(callSid, callbackData) {
    try {
      const result = await db.query(
        "SELECT id FROM connect2call_requests WHERE call_sid = $1 LIMIT 1",
        [callSid],
      );

      if (result.rows.length === 0) {
        console.log(`No connect2call request found for CallSid: ${callSid}`);
        return;
      }

      const updateData = {
        date_updated: new Date().toISOString(),
        last_updated: new Date(),
      };

      const mappings = {
        status: ["CallStatus", "status"],
        start_time: ["StartTime", "start_time"],
        end_time: ["EndTime", "end_time"],
        duration: ["Duration", "duration"],
        price: ["Price", "price"],
        answered_by: ["AnsweredBy", "answered_by"],
        recording_url: ["RecordingUrl", "recording_url"],
        recording_sid: ["RecordingSid", "recording_sid"],
        recording_duration: ["RecordingDuration", "recording_duration"],
        hangup_cause: ["HangupCause", "hangup_cause"],
        error_code: ["ErrorCode", "error_code"],
        error_message: ["ErrorMessage", "error_message"],
      };

      const updateFields = [];
      const updateValues = [];
      let paramIndex = 1;

      for (const [field, keys] of Object.entries(mappings)) {
        for (const key of keys) {
          if (callbackData[key] !== undefined && callbackData[key] !== null) {
            updateFields.push(`${field} = $${paramIndex}`);
            let value = callbackData[key];

            if (field.includes("duration")) {
              value = this.parseDuration(value);
            } else if (field === "price") {
              value = parseFloat(value) || 0;
            }

            updateValues.push(value);
            paramIndex++;
            break;
          }
        }
      }

      if (updateFields.length > 0) {
        updateFields.push(`date_updated = $${paramIndex}`);
        updateFields.push(`last_updated = $${paramIndex + 1}`);
        updateValues.push(new Date().toISOString());
        updateValues.push(new Date());
        updateValues.push(callSid);

        const updateQuery = `
          UPDATE connect2call_requests 
          SET ${updateFields.join(", ")} 
          WHERE call_sid = $${paramIndex + 2}
        `;

        await db.query(updateQuery, updateValues);
        console.log(
          `Updated PostgreSQL record with webhook data for CallSid: ${callSid}`,
        );
      }
    } catch (error) {
      console.error("Error updating connect2call status:", error);
      throw error;
    }
  }

  async fetchAndUpdateCallDetails(callSid) {
    const url = `https://${this.subdomain}/v2/accounts/${this.sid}/calls/${callSid}`;

    try {
      const response = await axios.get(url, {
        headers: {
          Authorization: this.getAuthHeader(),
          "Content-Type": "application/json",
        },
      });

      const callData = response.data?.response || response.data;
      if (!callData) {
        throw new Error("No call details found in v2 response");
      }

      await this.updateConnect2CallFromAPI(callSid, callData);
    } catch (error) {
      console.error("Error fetching v2 call details:", error);
    }
  }

  async updateConnect2CallFromAPI(callSid, callData) {
    try {
      const result = await db.query(
        "SELECT id FROM connect2call_requests WHERE call_sid = $1 LIMIT 1",
        [callSid],
      );

      if (result.rows.length === 0) {
        console.log(`No connect2call request found for CallSid: ${callSid}`);
        return;
      }

      const updateQuery = `
        UPDATE connect2call_requests 
        SET status = $1, duration = $2, end_time = $3, price = $4, answered_by = $5, 
            recording_url = $6, recording_sid = $7, recording_duration = $8, 
            hangup_cause = $9, last_api_sync = $10, date_updated = $11
        WHERE call_sid = $12
      `;

      const updateValues = [
        callData.status,
        this.parseDuration(callData.duration),
        callData.end_time,
        parseFloat(callData.price || 0),
        callData.answered_by,
        callData.recording_url,
        callData.recording_sid,
        this.parseDuration(callData.recording_duration),
        callData.hangup_cause,
        new Date(),
        new Date().toISOString(),
        callSid,
      ];

      await db.query(updateQuery, updateValues);
      console.log(
        `PostgreSQL updated with Exotel v2 details for CallSid: ${callSid}`,
      );
    } catch (error) {
      console.error("Error updating connect2call from API:", error);
      throw error;
    }
  }

  async getAllConnect2CallRequests(limit = 50, startAfterDocId = null) {
    try {
      let query = `
        SELECT * FROM connect2call_requests 
        ORDER BY created_at DESC 
        LIMIT $1
      `;
      let values = [limit];

      if (startAfterDocId) {
        query = `
          SELECT * FROM connect2call_requests 
          WHERE id > $2
          ORDER BY created_at DESC 
          LIMIT $1
        `;
        values = [limit, startAfterDocId];
      }

      const result = await db.query(query, values);
      return result.rows;
    } catch (error) {
      console.error("Error fetching connect2call requests:", error);
      throw error;
    }
  }

  async getConnect2CallStatusLogs(callSid) {
    try {
      const result = await db.query(
        `
        SELECT * FROM connect2call_status_logs 
        WHERE call_sid = $1 
        ORDER BY received_at DESC
      `,
        [callSid],
      );

      return result.rows;
    } catch (error) {
      console.error("Error fetching connect2call status logs:", error);
      throw error;
    }
  }
}

module.exports = ExotelConnect;
