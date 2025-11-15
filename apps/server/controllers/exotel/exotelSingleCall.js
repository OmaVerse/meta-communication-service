const axios = require("axios");
const db = require("../../db2");
const {getCurrentIST} = require("./ISThelper");
// const { emit } = require("../../server");

const makeCall = async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({ error: "phoneNumber is required in body" });
    }

    const {
      EXOTEL_API_KEY,
      EXOTEL_API_TOKEN,
      EXOTEL_SID,
      EXOTEL_SUBDOMAIN,
      EXOTEL_CALLERID,
      BASE_URL,
    } = process.env;

    if (
      !EXOTEL_API_KEY ||
      !EXOTEL_API_TOKEN ||
      !EXOTEL_SID ||
      !EXOTEL_SUBDOMAIN ||
      !EXOTEL_CALLERID ||
      !BASE_URL
    ) {
      return res
        .status(500)
        .json({ error: "Missing required environment variables" });
    }

    const authHeader = Buffer.from(
      `${EXOTEL_API_KEY}:${EXOTEL_API_TOKEN}`,
    ).toString("base64");
    const url = `https://${EXOTEL_SUBDOMAIN}/v1/Accounts/${EXOTEL_SID}/Calls/connect.json`;

    const payload = {
      From: phoneNumber,
      To: EXOTEL_CALLERID,
      CallerId: EXOTEL_CALLERID,
      Url: "http://my.exotel.com/swapecosolutions1/exoml/start_voice/953324",
      StatusCallback: `${BASE_URL}/api/exotel/single-call-status`,
      TimeLimit: 30,
      TimeOut: 30,
      CallType: "trans",
      Record: "true",
    };

    const response = await axios.post(url, new URLSearchParams(payload), {
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    const callData = response.data?.Call;

    await db.query(
      `
      INSERT INTO singlecall_requests (
        timestamp, initiated_to, status, sid, duration, direction, 
        recording_url, full_response
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `,
      [
        getCurrentIST().isoString,
        phoneNumber,
        callData?.Status || "unknown",
        callData?.Sid,
        callData?.Duration || null,
        callData?.Direction,
        callData?.RecordingUrl || null,
        JSON.stringify(callData),
      ],
    );

    // emit('call_initiated_exotel', {
    //   phoneNumber,
    //   sid: callData?.Sid,
    //   status: callData?.Status,
    //   recordingUrl: callData?.RecordingUrl || null,
    //   duration: callData?.Duration || null,
    //   direction: callData?.Direction,
    //   fullResponse: callData,
    //   timestamp: new Date().toISOString()
    // });

    res.status(200).json({
      message: "Call initiated and stored successfully",
      sid: callData?.Sid,
      status: callData?.Status,
      recordingUrl: callData?.RecordingUrl || null,
    });
  } catch (error) {
    console.error("Error initiating call:", error);
    if (error.response) {
      return res.status(error.response.status).json({
        error: "Failed to initiate call",
        details: error.response.data,
      });
    }
    res.status(500).json({ error: "Internal server error" });
  }
};

const singleCallStatus = async (req, res) => {
  try {
    const statusData = req.body;

    await db.query(
      `
      INSERT INTO singlecall_logs (
        timestamp, call_sid, call_status, call_from, call_to, 
        direction, start_time, end_time, duration, recording_url, 
        hangup_cause, error_code, error_message, full_callback_data
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
    `,
      [
        getCurrentIST().isoString,
        statusData.CallSid || statusData.Sid,
        statusData.CallStatus || statusData.Status,
        statusData.CallFrom || statusData.From,
        statusData.CallTo || statusData.To,
        statusData.Direction,
        statusData.StartTime,
        statusData.EndTime,
        statusData.Duration ? parseInt(statusData.Duration) : null,
        statusData.RecordingUrl,
        statusData.HangupCause,
        statusData.ErrorCode,
        statusData.ErrorMessage,
        JSON.stringify(statusData),
      ],
    );

    res.status(200).json({ message: "Callback received" });
  } catch (error) {
    console.error("Error in single-call-status callback:", error);
    res.status(500).json({ error: "Failed to process callback" });
  }
};

module.exports = {
  makeCall,
  singleCallStatus,
};
