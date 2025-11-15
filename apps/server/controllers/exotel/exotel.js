const axios = require("axios");
const { emitEvent: emit } = require("../../websocket");
const db = require("../../db2");
const { digitTemplate } = require("../../templateViaCall2");
const ExotelConnect = require("../../exotelConnect2");
const { getCurrentIST } = require("./ISThelper");
const exotelConnect = new ExotelConnect();

const createCampaign = async (req, res) => {
  try {
    const phoneNumbers = ["+919911952400", "+917518526993"];
    // const phoneNumbers = ['+919911952400'];

    if (
      !phoneNumbers ||
      !Array.isArray(phoneNumbers) ||
      phoneNumbers.length === 0
    ) {
      return res
        .status(400)
        .json({ error: "phoneNumbers array is required and cannot be empty" });
    }

    const caller_id = process.env.EXOTEL_CALLERID;
    const apiKey = process.env.EXOTEL_API_KEY;
    const apiToken = process.env.EXOTEL_API_TOKEN;
    const subdomain = process.env.EXOTEL_SUBDOMAIN;
    const sid = process.env.EXOTEL_SID;

    if (!caller_id || !apiKey || !apiToken || !subdomain || !sid) {
      return res
        .status(500)
        .json({ error: "Missing required environment variables" });
    }

    const url = `https://${subdomain}/v2/accounts/${sid}/campaigns`;
    const authHeader = Buffer.from(`${apiKey}:${apiToken}`).toString("base64");

    const response = await axios.post(
      url,
      {
        campaigns: [
          {
            caller_id: caller_id,
            from: phoneNumbers,
            type: "trans",
            recording: "true",
            url: "http://my.exotel.com/swapecosolutions1/exoml/start_voice/953324",
            call_status_callback: `https://server.jobairoin.com/api/exotel/campaign-status-callback`,
            call_duplicate_numbers: false,
            retries: {
              number_of_retries: 0,
              interval_mins: 1,
              mechanism: "Exponential",
              on_status: ["failed", "busy", "no-answer"],
            },
          },
        ],
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${authHeader}`,
        },
      }
    );

    console.log("Campaign created successfully:", response.data);

    emit("campaign_created_exotel", {
      campaignId: response.data.response?.[0]?.data?.campaign_sid || null,
      status: response.data.response?.[0]?.data?.status || "unknown",
      total_calls: response.data.response?.[0]?.data?.total_calls || 0,
      successful_calls:
        response.data.response?.[0]?.data?.successful_calls || 0,
      failed_calls: response.data.response?.[0]?.data?.failed_calls || 0,
      busy_calls: response.data.response?.[0]?.data?.busy_calls || 0,
      no_answer_calls: response.data.response?.[0]?.data?.no_answer_calls || 0,
      timestamp: getCurrentIST().isoString,
    });

    res.status(response.status).json(response.data);
  } catch (error) {
    console.error("Error creating campaign:", error);
    if (error.response) {
      return res.status(error.response.status).json({
        error: "Failed to create campaign",
        details: error.response.data,
      });
    }
    res.status(500).json({ error: "Internal server error" });
  }
};

const fetchCampaignCallDetails = async (campaignId) => {
  try {
    const apiKey = process.env.EXOTEL_API_KEY;
    const apiToken = process.env.EXOTEL_API_TOKEN;
    const subdomain = process.env.EXOTEL_SUBDOMAIN;
    const sid = process.env.EXOTEL_SID;

    if (!apiKey || !apiToken || !subdomain || !sid) {
      console.error(
        "Missing required environment variables for fetchCampaignCallDetails"
      );
      return;
    }

    const authHeader = Buffer.from(`${apiKey}:${apiToken}`).toString("base64");
    const url = `https://${subdomain}/v2/accounts/${sid}/campaigns/${campaignId}/call-details`;

    const response = await axios.get(url, {
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
    });

    console.log(
      "Campaign call details fetched via fetchCampaignCallDetails:",
      response.data
    );

    const callDetails = response.data.response || [];

    await db.query(
      `
          INSERT INTO campaign_call_details (
            campaign_id, total_calls, timestamp, status, campaign_summary
          ) VALUES ($1, $2, $3, $4, $5)
        `,
      [
        campaignId,
        callDetails.length,
        new Date(),
        "fetched",
        JSON.stringify({
          total_calls: callDetails.length,
          successful_calls: callDetails.filter(
            (call) => (call.data || call).status === "completed"
          ).length,
          failed_calls: callDetails.filter(
            (call) => (call.data || call).status === "failed"
          ).length,
          busy_calls: callDetails.filter(
            (call) => (call.data || call).status === "busy"
          ).length,
          no_answer_calls: callDetails.filter(
            (call) => (call.data || call).status === "no-answer"
          ).length,
        }),
      ]
    );

    for (const call of callDetails) {
      const callData = call.data || call;

      if (!callData.call_sid) {
        console.warn("Skipping call without call_sid:", callData);
        continue;
      }

      const existingCall = await db.query(
        `
            SELECT 1 FROM call_campaign_info 
            WHERE call_sid = $1 AND campaign_sid = $2
          `,
        [callData.call_sid, campaignId]
      );

      if (existingCall.rows.length === 0) {
        await db.query(
          `
              INSERT INTO call_campaign_info (
                call_sid, campaign_sid, from_number, to_number, caller_id, status, 
                start_time, end_time, duration, call_duration, direction, call_type, 
                recording_url, recording_status, recording_duration, digits, price, 
                price_unit, error_code, error_message, answered_by, machine_detection, 
                hangup_cause, status_callback_url, status_callback_method, custom_field, 
                created_time, updated_time, stored_at, original_call_data
              ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30)
            `,
          [
            callData.call_sid || null,
            campaignId,
            callData.from || null,
            callData.number || callData.to || null,
            callData.caller_id || null,
            callData.status || null,
            callData.start_time || callData.date_created || null,
            callData.end_time || null,
            callData.duration || callData.on_call_duration || 0,
            callData.on_call_duration || callData.duration || 0,
            callData.direction || null,
            callData.call_type || null,
            callData.recording_url || null,
            callData.recording_status || null,
            callData.recording_duration || 0,
            callData.digit || callData.digits
              ? String(callData.digit || callData.digits)
              : null,
            callData.price || 0,
            callData.price_unit || null,
            callData.error_code || null,
            callData.error_message || null,
            callData.answered_by || null,
            callData.machine_detection || null,
            callData.hangup_cause || null,
            callData.status_callback_url || null,
            callData.status_callback_method || null,
            callData.custom_field || null,
            callData.date_created || callData.created_time || null,
            callData.updated_time || null,
            new Date(),
            JSON.stringify(call),
          ]
        );

        // ✅ FIXED: Extract phoneNumber and digit from callData INSIDE the if block
        const phoneNumber =
          callData.number || callData.to || callData.phone_number;
        const digit = callData.digit || callData.digits || "";

        if (phoneNumber) {
          console.log(
            `Processing digit template for ${phoneNumber} with digit: ${digit}`
          );
          await digitTemplate(phoneNumber, digit);
        } else {
          console.warn("No phone number found in call data:", callData);
        }
      } else {
        console.log(
          `Call ${callData.call_sid} already processed, skipping digitTemplate.`
        );
      }
    }

    emit("campaign_call_details_fetched_exotel", {
      campaignId,
      totalCalls: callDetails.length,
      timestamp: getCurrentIST().isoString,
      data: callDetails,
    });

    console.log(
      `Stored ${callDetails.length} call details for campaign ${campaignId}`
    );

    return {
      message: "Call details fetched and stored successfully",
      campaignId,
      totalCalls: callDetails.length,
      data: callDetails,
    };
  } catch (error) {
    console.error("Error in fetchCampaignCallDetails:", error);
    throw error;
  }
};

const campaignStatusCallback = async (req, res) => {
  try {
    const campaignStatusData = req.body;

    console.log("Received campaign status callback:", campaignStatusData);

    await db.query(
      `
          INSERT INTO campaign_status_logs (
            timestamp, campaign_sid, status, total_calls, successful_calls, 
            failed_calls, busy_calls, no_answer_calls, created_time, updated_time, 
            start_time, end_time, data
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        `,
      [
        new Date(),
        campaignStatusData.campaign_sid || null,
        campaignStatusData.status || null,
        campaignStatusData.total_calls || 0,
        campaignStatusData.successful_calls || 0,
        campaignStatusData.failed_calls || 0,
        campaignStatusData.busy_calls || 0,
        campaignStatusData.no_answer_calls || 0,
        campaignStatusData.created_time || null,
        campaignStatusData.updated_time || null,
        campaignStatusData.start_time || null,
        campaignStatusData.end_time || null,
        JSON.stringify(campaignStatusData),
      ]
    );

    emit("campaign_status_update_exotel", {
      campaignId: campaignStatusData.campaign_sid || null,
      status: campaignStatusData.status || "unknown",
      total_calls: campaignStatusData.total_calls || 0,
      successful_calls: campaignStatusData.successful_calls || 0,
      failed_calls: campaignStatusData.failed_calls || 0,
      busy_calls: campaignStatusData.busy_calls || 0,
      no_answer_calls: campaignStatusData.no_answer_calls || 0,
      timestamp: getCurrentIST().isoString,
    });

    if (campaignStatusData.status === "completed") {
      const campaignId = campaignStatusData.campaign_sid;
      if (campaignId) {
        console.log(
          `Campaign ${campaignId} completed. Fetching call details...`
        );
        await fetchCampaignCallDetails(campaignId);
      }
    }

    res
      .status(200)
      .json({ message: "Campaign status callback processed successfully" });
  } catch (error) {
    console.error("Error processing campaign status callback:", error);
    res.status(500).json({ error: "Failed to process callback" });
  }
};

const campaignCallDetails = async (req, res) => {
  try {
    const { campaignId } = req.params;

    const apiKey = process.env.EXOTEL_API_KEY;
    const apiToken = process.env.EXOTEL_API_TOKEN;
    const subdomain = process.env.EXOTEL_SUBDOMAIN;
    const sid = process.env.EXOTEL_SID;

    if (!apiKey || !apiToken || !subdomain || !sid) {
      return res
        .status(500)
        .json({ error: "Missing required environment variables" });
    }

    const authHeader = Buffer.from(`${apiKey}:${apiToken}`).toString("base64");
    const url = `https://${subdomain}/v2/accounts/${sid}/campaigns/${campaignId}/call-details`;

    const response = await axios.get(url, {
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
    });

    console.log("Campaign call details fetched:", response.data);

    const callDetails = response.data.response || [];

    await db.query(
      `
          INSERT INTO campaign_call_details (
            campaign_id, total_calls, timestamp, status, campaign_summary
          ) VALUES ($1, $2, $3, $4, $5)
        `,
      [
        campaignId,
        callDetails.length,
        new Date(),
        "fetched",
        JSON.stringify({
          total_calls: callDetails.length,
          successful_calls: callDetails.filter(
            (call) => (call.data || call).status === "completed"
          ).length,
          failed_calls: callDetails.filter(
            (call) => (call.data || call).status === "failed"
          ).length,
          busy_calls: callDetails.filter(
            (call) => (call.data || call).status === "busy"
          ).length,
          no_answer_calls: callDetails.filter(
            (call) => (call.data || call).status === "no-answer"
          ).length,
        }),
      ]
    );

    for (const call of callDetails) {
      const callData = call.data || call;

      await db.query(
        `
            INSERT INTO call_campaign_info (
              call_sid, campaign_sid, from_number, to_number, caller_id, status, 
              start_time, end_time, duration, call_duration, direction, call_type, 
              recording_url, recording_status, recording_duration, digits, price, 
              price_unit, error_code, error_message, answered_by, machine_detection, 
              hangup_cause, status_callback_url, status_callback_method, custom_field, 
              created_time, updated_time, stored_at, original_call_data
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30)
          `,
        [
          callData.call_sid || null,
          campaignId,
          callData.from || null,
          callData.number || callData.to || null,
          callData.caller_id || null,
          callData.status || null,
          callData.start_time || callData.date_created || null,
          callData.end_time || null,
          callData.duration || callData.on_call_duration || 0,
          callData.on_call_duration || callData.duration || 0,
          callData.direction || null,
          callData.call_type || null,
          callData.recording_url || null,
          callData.recording_status || null,
          callData.recording_duration || 0,
          callData.digit || callData.digits
            ? String(callData.digit || callData.digits)
            : null,
          callData.price || 0,
          callData.price_unit || null,
          callData.error_code || null,
          callData.error_message || null,
          callData.answered_by || null,
          callData.machine_detection || null,
          callData.hangup_cause || null,
          callData.status_callback_url || null,
          callData.status_callback_method || null,
          callData.custom_field || null,
          callData.date_created || callData.created_time || null,
          callData.updated_time || null,
          new Date(),
          JSON.stringify(call),
        ]
      );

      const phoneNumber =
        callData.number || callData.to || callData.phone_number;
      const digit = callData.digit || callData.digits || "";

      if (phoneNumber) {
        console.log(
          `Processing digit template for ${phoneNumber} with digit: ${digit}`
        );
        await digitTemplate(phoneNumber, digit);
      } else {
        console.log("No phone number found in call data:", callData);
      }
    }

    emit("campaign_call_details_fetched_exotel", {
      campaignId,
      totalCalls: callDetails.length,
      timestamp: getCurrentIST().isoString,
      data: callDetails,
    });

    console.log(
      `Stored ${callDetails.length} call details for campaign ${campaignId}`
    );

    res.status(200).json({
      message: "Call details fetched and stored successfully",
      campaignId,
      totalCalls: callDetails.length,
      data: callDetails,
    });
  } catch (error) {
    console.error("Error fetching campaign call details:", error);
    if (error.response) {
      return res.status(error.response.status).json({
        error: "Failed to fetch call details",
        details: error.response.data,
      });
    }
    res.status(500).json({ error: "Internal server error" });
  }
};

const campaignDeatils = async (req, res) => {
  try {
    const { campaignId } = req.params;
    const apiKey = process.env.EXOTEL_API_KEY;
    const apiToken = process.env.EXOTEL_API_TOKEN;
    const subdomain = process.env.EXOTEL_SUBDOMAIN;
    const sid = process.env.EXOTEL_SID;

    const authHeader = Buffer.from(`${apiKey}:${apiToken}`).toString("base64");
    const url = `https://${subdomain}/v2/accounts/${sid}/campaigns/${campaignId}`;

    const response = await axios.get(url, {
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
    });

    const campaignData = response.data.response?.[0]?.data || response.data;

    await db.query(
      `
          INSERT INTO campaigns (
            campaign_id, campaign_sid, name, type, campaign_status, status, 
            caller_id, url, method, recording, total_calls, successful_calls, 
            failed_calls, busy_calls, no_answer_calls, created_time, updated_time, 
            start_time, end_time, status_callback_url, status_callback_method, 
            report_url, retries, from_numbers, campaign_data, timestamp, fetched_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27)
        `,
      [
        campaignId,
        campaignData.campaign_sid || campaignId,
        campaignData.name || null,
        campaignData.type || null,
        campaignData.status || "unknown",
        "stored",
        campaignData.caller_id || null,
        campaignData.url || null,
        campaignData.method || null,
        campaignData.recording || null,
        campaignData.total_calls || 0,
        campaignData.successful_calls || 0,
        campaignData.failed_calls || 0,
        campaignData.busy_calls || 0,
        campaignData.no_answer_calls || 0,
        campaignData.created_time || null,
        campaignData.updated_time || null,
        campaignData.start_time || null,
        campaignData.end_time || null,
        campaignData.status_callback_url || null,
        campaignData.status_callback_method || null,
        campaignData.report_url || response.data?.report_url || null,
        JSON.stringify(campaignData.retries || null),
        JSON.stringify(campaignData.from || null),
        JSON.stringify(response.data),
        new Date(),
        new Date(),
      ]
    );

    res.json({
      message: "Campaign details fetched and stored",
      campaignId,
      data: response.data,
    });
  } catch (error) {
    console.error("Error fetching campaign details:", error);
    if (error.response) {
      return res.status(error.response.status).json({
        error: "Failed to fetch campaign details",
        details: error.response.data,
      });
    }
    res.status(500).json({ error: "Internal server error" });
  }
};

const campaigns = async (req, res) => {
  try {
    const { offset = 0, limit = 20 } = req.query;
    const apiKey = process.env.EXOTEL_API_KEY;
    const apiToken = process.env.EXOTEL_API_TOKEN;
    const subdomain = process.env.EXOTEL_SUBDOMAIN;
    const sid = process.env.EXOTEL_SID;

    const authHeader = Buffer.from(`${apiKey}:${apiToken}`).toString("base64");
    const url = `https://${subdomain}/v2/accounts/${sid}/campaigns`;

    const response = await axios.get(url, {
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      params: { offset, limit },
    });

    res.status(200).json({
      message: "Campaigns fetched successfully",
      data: response.data,
    });
  } catch (error) {
    console.error("Error fetching campaigns:", error);
    if (error.response) {
      return res.status(error.response.status).json({
        error: "Failed to fetch campaigns",
        details: error.response.data,
      });
    }
    res.status(500).json({ error: "Internal server error" });
  }
};

const connect2call = async (req, res) => {
  try {
    const { fromNumber, toNumber, agent_id } = req.body;

    if (!fromNumber || !toNumber) {
      return res
        .status(400)
        .json({ error: "fromNumber and toNumber are required" });
    }

    const baseUrl =
      process.env.BASE_URL || "https://dcommunication.jobairoin.com";
    const callbackUrl = `${baseUrl}/api/exotel/connect2call-callback`;

    const result = await exotelConnect.createConnect2Call(
      fromNumber,
      toNumber,
      callbackUrl
    );
    await db.query(
      `
      INSERT INTO all_call_info (
        call_sid, from_number, to_number, caller_id, status, direction,
        start_time, end_time, duration, call_duration, call_type,
        recording_url, recording_status, recording_duration,
        price, price_unit, answered_by, hangup_cause,
        error_code, error_message, digits, custom_field,
        created_time, updated_time, fetch_date, raw_call_data,agent_id
      ) VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9, $10, $11,
        $12, $13, $14,
        $15, $16, $17, $18,
        $19, $20, $21, $22,
        $23, $24, $25, $26,
        $27
      )
    `,
      [
        result.data?.Sid || result.Sid || null,
        fromNumber,
        toNumber,
        fromNumber,
        result.data?.Status || result.status || null,
        result.data?.Direction || "outgoing",
        result.data?.StartTime ? new Date(result.data.StartTime) : null,
        result.data?.EndTime ? new Date(result.data.EndTime) : null,
        parseInt(result.data?.Duration || 0),
        parseInt(result.data?.Duration || 0),
        result.data?.CallType || "connect2call",
        result.data?.RecordingUrl || null,
        result.data?.RecordingStatus || null,
        parseInt(result.data?.RecordingDuration || 0),
        result.data?.Price ? parseFloat(result.data.Price) : null,
        result.data?.PriceUnit || null,
        result.data?.AnsweredBy || null,
        result.data?.HangupCause || null,
        result.data?.ErrorCode || null,
        result.data?.ErrorMessage || null,
        result.data?.Digits || null,
        result.data?.CustomField || null,
        getCurrentIST().isoString,
        getCurrentIST().isoString,
        getCurrentIST().isoString,
        JSON.stringify(result),
        agent_id,
      ]
    );

    const updateAgentStatus = await db.query(
      `UPDATE "exotel_agent" SET status= 'busy', last_call_at = $1 WHERE agent_id=$2`,
      [getCurrentIST().isoString, agent_id]
    );
    if (updateAgentStatus.rowCount === 0) {
      console.warn(`No agent found with phone ${fromNumber} to update status`);
    }

    emit("outgoing_call", {
      phoneNumber: toNumber,
      type: "outgoing_call",
      message: `Outgoing call initiated from ${fromNumber} to ${toNumber}`,
      createdAt: getCurrentIST().isoString,
    });

    return res.status(200).json({
      message: "Connect2call request created successfully",
      ...result,
    });
  } catch (error) {
    console.error(" Error creating connect2call:", error.message);
    if (error.response) {
      return res.status(error.response.status).json({
        error: "Failed to create connect2call",
        details: error.response.data,
      });
    }
    res.status(500).json({ error: "Internal server error" });
  }
};

const connect2CallCallback = async (req, res) => {
  try {
    const callbackData = req.body;
    const result = await exotelConnect.handleConnect2CallCallback(callbackData);
    res.status(200).json(result);
  } catch (error) {
    console.error(" Callback handler error:", error.message);
    res.status(500).json({ error: "Callback processing failed" });
  }
};

const connect2CallRequests = async (req, res) => {
  try {
    const { limit = 50, startAfterId = null } = req.query;

    const requests = await exotelConnect.getAllConnect2CallRequests(
      parseInt(limit),
      startAfterId
    );

    res.status(200).json({
      message: "Connect2call requests fetched successfully",
      data: requests,
      count: requests.length,
    });
  } catch (error) {
    console.error(" Error fetching connect2call requests:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

const connect2CallLogs = async (req, res) => {
  try {
    const { callSid } = req.params;

    const logs = await exotelConnect.getConnect2CallStatusLogs(callSid);

    res.status(200).json({
      message: "Connect2call logs fetched successfully",
      data: logs,
      count: logs.length,
    });
  } catch (error) {
    console.error(" Error fetching connect2call logs:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

const exotelWebhook = async (req, res) => {
  const {
    CallSid,
    CallFrom,
    CallTo,
    CallStatus,
    Direction,
    Created,
    DialCallDuration,
    StartTime,
    EndTime,
    CallType,
    DialWhomNumber,
    From,
    To,
    CurrentTime,
    DialCallStatus,
    digits,
    CustomField,
    RecordingUrl,
    RecordingSid,
    RecordingDuration,
    Price,
    PriceUnit,
    AnsweredBy,
    HangupCause,
    ErrorCode,
    ErrorMessage,
  } = req.query;

  const phoneNumber = CallFrom;
  console.log("Exotel webhook received:", req.query);

  emit("incoming_call", {
    phoneNumber,
    type: "incoming_call",
    message: `Incoming call from ${CallFrom} to ${CallTo}`,
    createdAt: getCurrentIST().isoString,
  });

  try {
    let agentId = null;
    let agentPhone = "";

    const lastAgentResult = await db.query(
      `SELECT agent_id 
        FROM exotel_users
        WHERE phone_number = $1 
        ORDER BY assigned_at DESC 
        LIMIT 1`,
      [phoneNumber]
    );

    if (lastAgentResult.rows.length > 0) {
      const lastAgentId = lastAgentResult.rows[0].agent_id;

      const availableAgentResult = await db.query(
        `SELECT a.id as agent_id, a.mobile_number
          FROM exotel_agent ea
          JOIN agents a ON ea.agent_id = a.id
          WHERE ea.agent_id = $1
            AND ea.incoming_available = 'on'
            AND ea.status = 'available'
            AND a.role = 'AGENT'
          LIMIT 1`,
        [lastAgentId]
      );

      if (availableAgentResult.rows.length > 0) {
        const agent = availableAgentResult.rows[0];
        agentId = agent.agent_id;
        agentPhone = agent.mobile_number;
        console.log(`Reconnected last agent ${agentId} to ${phoneNumber}`);
      }
    }

    if (!agentId) {
      const agentResult = await db.query(`
          SELECT ea.agent_id, a.mobile_number
          FROM exotel_agent ea
          JOIN agents a ON ea.agent_id = a.id
          WHERE ea.incoming_available = 'on'
            AND ea.status = 'available'
            AND a.role = 'AGENT'
          LIMIT 1
        `);

      if (agentResult.rows.length > 0) {
        const agent = agentResult.rows[0];
        agentId = agent.agent_id;
        agentPhone = agent.mobile_number;
        console.log(`Assigned new agent ${agentId} to ${phoneNumber}`);
      } else {
        console.warn(`No agents available for ${phoneNumber}`);
      }
    }

    if (agentId) {
      const updateResult = await db.query(
        `UPDATE exotel_agent
          SET status = 'busy', last_call_at = $1
          WHERE agent_id = $2`,
        [getCurrentIST().isoString, agentId]
      );

      if (updateResult.rowCount === 0) {
        console.warn(`No agent found with ID ${agentId} to update availability`);
      }

      await db.query(
        `INSERT INTO exotel_users (phone_number, agent_id, status, assigned_at)
          VALUES ($1, $2, $3, $4)`,
        [phoneNumber, agentId, "in-call-with-agent", getCurrentIST().isoString]
      );

      await db.query(
        `INSERT INTO exotel_user_history (phone_number, agent_id, assigned_at)
          VALUES ($1, $2, $3)`,
        [phoneNumber, agentId, getCurrentIST().isoString]
      );

      emit("new_user_assignment_exotel", {
        phoneNumber,
        agentId,
        message: "User connected to agent",
        assignedAt: getCurrentIST().isoString,
      });
    }

    const insertResult = await db.query(
      `
        INSERT INTO all_call_info (
          call_sid, from_number, to_number, caller_id, status, direction,
          start_time, end_time, duration, call_duration, call_type,
          recording_url, recording_status, recording_duration,
          price, price_unit, answered_by, hangup_cause,
          error_code, error_message, digits, custom_field,
          created_time, updated_time, fetch_date, raw_call_data,
          agent_id
        ) VALUES (
          $1, $2, $3, $4, $5, $6,
          $7, $8, $9, $10, $11,
          $12, $13, $14,
          $15, $16, $17, $18,
          $19, $20, $21, $22,
          $23, $24, $25, $26,
          $27
        )
        `,
      [
        CallSid,
        CallFrom,
        CallTo,
        phoneNumber || null,
        CallStatus,
        Direction,
        StartTime ? new Date(StartTime) : null,
        EndTime ? new Date(EndTime) : null,
        parseInt(DialCallDuration) || 0,
        parseInt(DialCallDuration) || 0,
        CallType || null,
        RecordingUrl || null,
        DialCallStatus || null,
        parseInt(RecordingDuration) || 0,
        Price ? parseFloat(Price) : null,
        PriceUnit || null,
        AnsweredBy || null,
        HangupCause || null,
        ErrorCode || null,
        ErrorMessage || null,
        digits || null,
        CustomField || null,
        Created ? new Date(Created) : new Date(),
        CurrentTime ? new Date(CurrentTime) : new Date(),
        getCurrentIST().isoString,
        JSON.stringify(req.query),
        agentId || "",
      ]
    );

    if (insertResult.rowCount === 0) {
      console.error("Failed to insert call info into all_call_info");
    } else {
      console.log("Call info inserted into all_call_info successfully");
    }

    res.set("Content-Type", "text/plain");
    return res.status(200).send(agentPhone || "");
  } catch (error) {
    console.error("Error in Exotel webhook:", error);
    return res.sendStatus(500);
  }
};

const exotelPassthru = async (req, res) => {
  const {
    CallSid,
    CallFrom,
    CallTo,
    CallStatus,
    Direction,
    Created,
    DialCallDuration,
    StartTime,
    EndTime,
    CallType,
    DialWhomNumber,
    From,
    To,
    DialCallStatus,
    digits,
    CustomField,
    RecordingUrl,
    CurrentTime,
  } = req.query;

  console.log("Passthru webhook received:", req.query);

  try {
    if (!CallSid) {
      return res.status(400).json({ error: "Missing CallSid" });
    }

    const fetchDate = new Date(); // current server time
    const updatedTime = new Date();

    const agent = await db.query(
      `
        UPDATE all_call_info
        SET
          from_number = $1,
          to_number = $2,
          caller_id = $3,
          status = $4,
          direction = $5,
          start_time = $6,
          end_time = $7,
          call_duration = $8,
          call_type = $9,
          answered_by = $10,
          hangup_cause = $11,
          digits = $12,
          custom_field = $13,
          recording_url = $14,
          updated_time = $15,
          fetch_date = $16,
          raw_call_data = $17
        WHERE call_sid = $18
        RETURNING agent_id
      `,
      [
        From || CallFrom,
        To || CallTo,
        DialWhomNumber || null,
        CallStatus || null,
        Direction || null,
        StartTime ? new Date(StartTime) : null,
        EndTime ? new Date(EndTime) : null,
        DialCallDuration ? parseInt(DialCallDuration) : null,
        CallType || null,
        DialCallStatus || null,
        req.query?.["Legs[0][Cause]"] || null,
        digits ? digits.replace(/"/g, "") : null,
        CustomField || null,
        RecordingUrl || null,
        updatedTime,
        fetchDate,
        JSON.stringify(req.query),
        CallSid,
      ]
    );

    if (agent.rows.length === 0) {
      console.error(`No call found with CallSid ${CallSid}`);
      return res.status(404).json({ error: "Call not found" });
    } else {
      const agentId = agent.rows[0].agent_id;
      await db.query(
        `UPDATE exotel_agent SET status = $1 WHERE agent_id = $2`,
        ["available", agentId]
      );
    }

    return res.status(200).json({ message: "Call log updated successfully" });
  } catch (error) {
    console.error("Error in Passthru webhook:", error);
    return res.sendStatus(500);
  }
};
const outgoingCall = async ({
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
}) => {
  emit("outgoing_call", {
    phoneNumber,
    type: "outgoing_call",
    message: `Outgoing call to ${phoneNumber}`,
    createdAt: getCurrentIST().isoString,
  });

  let agentResult;

  if (groupName) {
    console.log(`Searching for an agent in group: ${groupName}`);

    const group = await db.query(`
        SELECT id FROM groups WHERE name = $1
      `, [groupName]);

    if (group.rows.length > 0) {
      const groupId = group.rows[0].id;
      agentResult = await db.query(`
          SELECT 
            ea.agent_id,
            a.mobile_number
          FROM 
            exotel_agent ea
          JOIN 
            agents a ON ea.agent_id = a.id
          JOIN
            group_agent ga ON ga.agent_id = a.id
          WHERE 
            ea.outgoing_available = 'on'
            AND a.role = 'AGENT'
            AND ga.group_id = $1
          ORDER BY 
            ea.count ASC
          LIMIT 1
        `, [groupId]);
    } else {
      console.warn(`Group "${groupName}" not found. Falling back to default assignment.`);
    }
  } else {
    const existingAgentId = await db.query(
      `
        SELECT agent_id from call_request
        WHERE phone_number = $1 AND status in ('pending', 'DNP1', 'DNP2')
        LIMIT 1
      `,
      [phoneNumber]
    );

    if (existingAgentId !== null && existingAgentId.rows.length > 0) {
      console.log(`Found existing pending call request for ${phoneNumber} with agent ${existingAgentId.rows[0].agent_id}`);
      return existingAgentId.rows[0].agent_id;
    }
  }

  if (!agentResult || agentResult.rows.length === 0) {
    console.log("No specific agent found. Assigning from default 'Remarketing' group.");
    const remarketingGroup = await db.query(`
        SELECT id FROM groups WHERE name = 'Remarketing'
      `);

    if (remarketingGroup.rows.length > 0) {
      const remarketingGroupId = remarketingGroup.rows[0].id;
      agentResult = await db.query(`
          SELECT 
            ea.agent_id,
            a.mobile_number
          FROM 
            exotel_agent ea
          JOIN 
            agents a ON ea.agent_id = a.id
          JOIN
            group_agent ga ON ga.agent_id = a.id
          WHERE 
            ea.outgoing_available = 'on'
            AND a.role = 'AGENT'
            AND ga.group_id = $1
          ORDER BY 
            ea.count ASC
          LIMIT 1
        `, [remarketingGroupId]);
    } else {
      console.warn("Default 'Remarketing' group not found. No agent can be assigned.");
    }
  }

  if (!agentResult || agentResult.rows.length === 0) {
    console.warn(`No available agents for call to ${phoneNumber}`);
    return null;
  }

  const agent = agentResult.rows[0];
  const assignedAt = getCurrentIST().isoString;

  await db.query(
    `
        UPDATE exotel_agent
        SET count = count + 1
        WHERE agent_id = $1
      `,
    [agent.agent_id]
  );

  await db.query(
    `
      INSERT INTO exotel_users (phone_number, agent_id, status, assigned_at)
      VALUES ($1, $2, $3, $4)
    `,
    [phoneNumber, agent.agent_id, "in-call-with-agent", assignedAt]
  );

  console.log(`Assigned agent ${agent.agent_id} to ${phoneNumber} for call request`);
  return agent.agent_id;
};

const handleReassignAgentOutgoing = async (req, res) => {
  const { phoneNumbers, newAgentId } = req.body;
  if (!phoneNumbers || !newAgentId) {
    return res.status(400).json({ error: "phoneNumbers and newAgentId are required" });
  }
  const client = await db.connect();
  const failedList = [];
  try {
    await client.query("BEGIN");
    const newAgent = await client.query(
      `SELECT * FROM exotel_agent WHERE agent_id = $1`,
      [newAgentId]
    );
    if (newAgent.rows.length === 0) {
      return res.status(404).json({ error: "New agent not found" });
    }
    for (const phoneNumber of phoneNumbers) {
      const userRes = await client.query(
        `SELECT * FROM call_request
         WHERE phone_number = $1
         AND status IN ('pending', 'DNP1', 'DNP2', 'DNP3', 'DNP4', 'DNP5', 'DNP6')`,
        [phoneNumber]
      );
      if (userRes.rowCount === 0 || !userRes.rows[0].agent_id) {
        failedList.push(phoneNumber);
        continue;
      }
      const currentAgentId = userRes.rows[0].agent_id;
      
    
      const updatedEntry = await client.query(
        `UPDATE call_request
         SET status = 'reassigned', 
             agent_id = $1,
             updated_at = NOW()
         WHERE phone_number = $2 
         AND status IN ('pending', 'DNP1', 'DNP2', 'DNP3', 'DNP4', 'DNP5', 'DNP6')
         RETURNING *`,
        [newAgentId, phoneNumber]
      );

      await client.query(
        `UPDATE exotel_agent SET count = count - 1 WHERE agent_id = $1`,
        [currentAgentId]
      );

      await client.query(
        `UPDATE exotel_agent SET count = count + 1
         WHERE agent_id = $1 AND outgoing_available = 'on'`,
        [newAgentId]
      );

      await client.query(
        `INSERT INTO exotel_user_history (phone_number, agent_id, assigned_at)
         VALUES ($1, $2, NOW())`,
        [phoneNumber, newAgentId]
      );

      emit("agent_reassigned_exotel_outgoing", {
        ob: updatedEntry.rows[0],
        phoneNumber,
        oldAgentId: currentAgentId,
        newAgentId,
        reassignedAt: getCurrentIST().isoString,
      });
    }
    await client.query("COMMIT");
    return res.status(200).json({
      success: true,
      message: `${phoneNumbers.length - failedList.length} numbers successfully reassigned and ${failedList.length} numbers failed${failedList.length > 0 ? " that are " + failedList.join(", ") : ""}`
    });
  } catch (error) {
    await client.query("ROLLBACK");
    return res.status(500).json({ error: error.message });
  } finally {
    client.release();
  }
};


const callLogs = async (req, res) => {
  try {
    const {
      startDate,
      endDate,
      status,
      direction,
      type,
      phoneNumber,
      limit = 50,
      skip = 0,
    } = req.query;

    let whereClauses = [];
    const values = [];
    let index = 1;

    if (phoneNumber) {
      whereClauses.push(
        `from_number ILIKE $${index++} OR to_number ILIKE $${index++}`
      );
      values.push(`%${phoneNumber}%`, `%${phoneNumber}%`);
    } else {
      if (startDate && endDate) {
        whereClauses.push(`fetch_date BETWEEN $${index} AND $${index + 1}`);
        values.push(startDate, endDate);
        index += 2;
      }
      if (status) {
        whereClauses.push(`status ILIKE $${index++}`);
        values.push(`%${status}%`);
      }
      if (direction) {
        whereClauses.push(`direction ILIKE $${index++}`);
        values.push(`%${direction}%`);
      }
      if (type) {
        whereClauses.push(`type ILIKE $${index++}`);
        values.push(`%${type}%`);
      }
    }

    const whereSQL =
      whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

    const countQuery = `SELECT COUNT(*) FROM all_call_info ${whereSQL}`;
    const countResult = await db.query(countQuery, values);
    const totalCount = parseInt(countResult.rows[0].count, 10);

    const paginatedQuery = `
        SELECT * FROM all_call_info
        ${whereSQL}
        ORDER BY created_time DESC
        LIMIT $${index++} OFFSET $${index}
      `;
    const paginatedValues = [...values, parseInt(limit), parseInt(skip)];
    const result = await db.query(paginatedQuery, paginatedValues);

    res.json({
      success: true,
      count: totalCount,
      callLogs: result.rows,
    });
  } catch (error) {
    console.error("Error fetching call logs:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch call logs",
      error: error.message,
    });
  }
};
const updateCallLogs = async (req, res) => {
  try {
    const { id } = req.params;
    const { remarks, type } = req.body;

    if (!id) {
      return res.status(400).json({ error: "id param is required" });
    }

    const result = await db.query(
      `
        UPDATE all_call_info
        SET
          remarks = COALESCE($1, remarks),
          type = COALESCE($2, type),
          updated_time = now()
        WHERE id = $3
        RETURNING *
      `,
      [remarks || null, type || null, id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Call log not found" });
    }

    return res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error updating call log:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const fetchCallDetailsForExistingCalls = async () => {
  try {
    const apiKey = process.env.EXOTEL_API_KEY;
    const apiToken = process.env.EXOTEL_API_TOKEN;
    const subdomain = process.env.EXOTEL_SUBDOMAIN;
    const sid = process.env.EXOTEL_SID;

    if (!apiKey || !apiToken || !subdomain || !sid) {
      console.error(
        "Missing required environment variables for fetchCallDetailsForExistingCalls"
      );
      return;
    }

    const authHeader = Buffer.from(`${apiKey}:${apiToken}`).toString("base64");

    const callSidsQuery = `
    SELECT DISTINCT call_sid FROM (
      SELECT call_sid FROM call_campaign_info WHERE call_sid IS NOT NULL AND flag = false
      UNION
      SELECT call_sid FROM all_call_info WHERE call_sid IS NOT NULL AND flag = false
    ) AS combined_sids;
  `;
    const callSidsResult = await db.query(callSidsQuery);
    const callSids = callSidsResult.rows.map((row) => row.call_sid);

    console.log(`Found ${callSids.length} call_sids to fetch details for`);

    if (callSids.length === 0) {
      return {
        success: true,
        message: "No new call_sids found to fetch",
        totalProcessed: 0,
      };
    }

    let successCount = 0;
    let errorCount = 0;

    for (const callSid of callSids) {
      try {
        const url = `https://${subdomain}/v1/Accounts/${sid}/Calls/${callSid}.json`;

        const response = await axios.get(url, {
          headers: {
            Authorization: `Basic ${authHeader}`,
            "Content-Type": "application/json",
          },
        });

        const callData = response.data.Call;
        console.log(callData.Status);

        const existingCall = await db.query(
          "SELECT 1 FROM all_call_info WHERE call_sid = $1",
          [callSid]
        );

        if (existingCall.rows.length > 0) {
          await db.query(
            `
                UPDATE all_call_info
                SET
                  from_number = $2,
                  to_number = $3,
                  caller_id = $4,
                  status = $5,
                  direction = $6,
                  start_time = $7,
                  end_time = $8,
                  duration = $9,
                  call_duration = $10,
                  call_type = $11,
                  recording_url = $12,
                  recording_status = $13,
                  recording_duration = $14,
                  price = $15,
                  price_unit = $16,
                  answered_by = $17,
                  hangup_cause = $18,
                  error_code = $19,
                  error_message = $20,
                  digits = $21,
                  custom_field = $22,
                  created_time = $23,
                  updated_time = $24,
                  fetch_date = $25,
                  raw_call_data = $26,
                  flag = $27
                WHERE call_sid = $1
              `,
            [
              callSid,
              callData.From,
              callData.To,
              callData.PhoneNumberSid,
              callData.Status,
              callData.Direction,
              callData.StartTime,
              callData.EndTime,
              callData.Duration,
              callData.Duration,
              callData.CallType,
              callData.RecordingUrl,
              callData.RecordingStatus,
              callData.RecordingDuration,
              callData.Price,
              callData.PriceUnit,
              callData.AnsweredBy,
              callData.HangupCause,
              callData.ErrorCode,
              callData.ErrorMessage,
              callData.Digits,
              callData.CustomField,
              callData.DateCreated,
              callData.DateUpdated,
              getCurrentIST().isoString,
              JSON.stringify(response.data),
              true
            ]
          );

          successCount++;
          console.log(
            `Successfully updated details for call_sid: ${callSid}`
          );
        }


        await new Promise((resolve) => setTimeout(resolve, 200));
      } catch (apiError) {
        console.error(
          `Error fetching call details for ${callSid}:`,
          apiError.message
        );
        errorCount++;
      }
    }

    await db.query(
      `
          INSERT INTO daily_fetch_logs (
            fetch_date, total_calls_fetched, calls_saved, calls_skipped,
            fetch_time, status, details
          ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        `,
      [
        getCurrentIST().date,
        callSids.length,
        successCount,
        errorCount,
        getCurrentIST().isoString,
        "completed",
        JSON.stringify({
          totalCallSids: callSids.length,
          successCount,
          errorCount,
          fetchTime: getCurrentIST().isoString,
        }),
      ]
    );

    return {
      success: true,
      totalProcessed: callSids.length,
      successCount,
      errorCount,
      message: `Successfully processed ${successCount} out of ${callSids.length} call_sids`,
    };
  } catch (error) {
    console.error("Error in fetchCallDetailsForExistingCalls:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};

const runDailyFetch = async () => {
  try {
    console.log("STARTING DAILY CALL DETAILS FETCH ");
    console.log("Time:", getCurrentIST().isoString);

    emit("daily_fetch_started", {
      date: getCurrentIST().date,
      timestamp: getCurrentIST().isoString,
    });

    const result = await fetchCallDetailsForExistingCalls();

    if (result.success) {
      console.log(" Daily fetch completed successfully:", result.message);

      emit("daily_fetch_completed", {
        date: getCurrentIST().date,
        totalProcessed: result.totalProcessed,
        successCount: result.successCount,
        errorCount: result.errorCount,
        timestamp: getCurrentIST().isoString,
        status: "success",
      });
    } else {
      console.error(" Daily fetch failed:", result.error);

      emit("daily_fetch_failed", {
        date: getCurrentIST().date,
        error: result.error,
        timestamp: getCurrentIST().isoString,
      });
    }

    console.log("=== DAILY CALL DETAILS FETCH ENDED ===");
  } catch (error) {
    console.error("Fatal error in daily fetch:", error);

    emit("daily_fetch_error", {
      error: error.message,
      timestamp: getCurrentIST().isoString,
    });
  }
};

const triggerDailyFetch = async (req, res) => {
  try {
    runDailyFetch();
    res.json({
      message: "Daily call details fetch triggered successfully",
      timestamp: getCurrentIST().isoString,
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to trigger daily fetch",
      details: error.message,
    });
  }
};

const handleCallAvailable = async (req, res) => {
  try {
    const { agent_id, incoming_available, outgoing_available } = req.body;

    if (!agent_id) {
      return res
        .status(400)
        .json({ success: false, message: "agent_id required" });
    }

    await db.query(
      `UPDATE exotel_agent 
        SET incoming_available = $1, outgoing_available = $2 
        WHERE agent_id = $3`,
      [incoming_available, outgoing_available, agent_id]
    );

    return res.json({
      success: true,
      message: `Agent ${agent_id} call availability updated`,
    });
  } catch (error) {
    console.error("Error updating call availability:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to update call availability",
      error: error.message,
    });
  }
};

module.exports = {
  createCampaign,
  campaignStatusCallback,
  campaignCallDetails,
  campaignDeatils,
  campaigns,
  connect2call,
  connect2CallCallback,
  connect2CallRequests,
  connect2CallLogs,
  exotelWebhook,
  exotelPassthru,
  callLogs,
  updateCallLogs,
  triggerDailyFetch,
  outgoingCall,
  handleReassignAgentOutgoing,
  handleCallAvailable,
  runDailyFetch,
};
