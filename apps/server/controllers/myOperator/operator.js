const axios = require("axios");
const db = require("../../db2");
const { emitEvent: emit } = require("../../websocket");

const connectCall = async (req, res) => {
  try {
    const { fromNumber, toNumber, agentId } = req.body;

    if (!fromNumber || !toNumber) {
      return res.status(400).json({ success: false, message: 'Both fromNumber and toNumber are required in the request body.' });
    }

    const requestBody = {
      "company_id": process.env.MYOPERATOR_COMPANY_ID,
      "secret_token": process.env.MYOPERATOR_SECRET_TOKEN,
      "type": "1",
      "number": `+91${toNumber}`,
      "number_2": `+91${fromNumber}`,
      "public_ivr_id": process.env.MYOPERATOR_PUBLIC_IVR_ID
    };

    const response = await axios.post(
      'https://obd-api.myoperator.co/obd-api-v1',
      requestBody,
      {
        headers: {
          'x-api-key': process.env.MYOPERATOR_API_KEY,
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.data && response.data.status === 'success' && response.data['unique_id']) {
      const callData = {
        call_sid: response.data['unique_id'],
        from_number: fromNumber,
        to_number: toNumber,
        agent_id: agentId || "",
        status: 'initiated',
        direction: 'outbound',
        call_type: 'click-to-call',
        provider: 'myoperator',
        created_time: new Date().toISOString(),
        raw_call_data: response.data
      };

      await db.query(
        `INSERT INTO all_call_info (
          call_sid, from_number, to_number, agent_id, status, direction, call_type, provider, created_time, updated_time, raw_call_data
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW() AT TIME ZONE 'Asia/Kolkata', NOW() AT TIME ZONE 'Asia/Kolkata', $9)`,
        [
          callData.call_sid,
          callData.from_number,
          callData.to_number,
          callData.agent_id,
          callData.status,
          callData.direction,
          callData.call_type,
          callData.provider,
          JSON.stringify(callData.raw_call_data)
        ]
      );
      emit('outgoing_call_myoperator', callData);
    }
    res.status(response.status).json(response.data);

  } catch (error) {
    console.error('API call failed:', error.response ? error.response.data : error.message);
    emit('outgoing_call_myoperator_failed', {
      error: error.response ? error.response.data : error.message,
      fromNumber: req.body.fromNumber,
      toNumber: req.body.toNumber,
      agentId: req.body.agentId
    });

    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ success: false, message: 'An internal server error occurred.' });
    }
  }
};

const callWebhook = async (req, res) => {
  try {
    const data = req.body;
    if (!data) { console.log("No data received"); 
      return; 
    }
    const {
      _ai: callId,
      _st: startTime,
      _et: endTime,
      _dr: duration,
      _ty: type,
      _ev: event,
      _fu: recordingUrl,
      _su: status,
      _ld: logs,
    } = data;

    console.log("Received MyOperator Webhook:", data);

    const query = `
      INSERT INTO all_call_info (
        call_sid, status, direction, start_time, end_time, 
        duration, call_duration, recording_url, created_time, updated_time, provider, raw_call_data
      ) VALUES ($1, $2, $3, $4, $5, $6, $6, $7, NOW() AT TIME ZONE 'Asia/Kolkata', NOW() AT TIME ZONE 'Asia/Kolkata', 'myoperator', $8)
      ON CONFLICT (call_sid) DO UPDATE SET
        status = EXCLUDED.status,
        direction = EXCLUDED.direction,
        start_time = EXCLUDED.start_time,
        end_time = EXCLUDED.end_time,
        duration = EXCLUDED.duration,
        call_duration = EXCLUDED.call_duration,
        recording_url = EXCLUDED.recording_url,
        updated_time = NOW() AT TIME ZONE 'Asia/Kolkata',
        raw_call_data = all_call_info.raw_call_data || EXCLUDED.raw_call_data;
    `;

    const values = [
      callId,
      status,
      type,
      startTime ? new Date(startTime) : null,
      endTime ? new Date(endTime) : null,
      duration ? parseInt(duration) : 0,
      recordingUrl || null,
      JSON.stringify({ [event]: data })
    ];

    await db.query(query, values);

    console.log(`Call log for ${callId} processed successfully.`);

    emit('call_status_update_myoperator', {
      call_sid: callId,
      status,
      direction: type,
      start_time: startTime,
      end_time: endTime,
      duration: duration ? parseInt(duration) : 0,
      recording_url: recordingUrl || null,
      event: event,
      provider: 'myoperator'
    });

    res.status(200).send("Webhook received successfully");
  } catch (err) {
    console.error("Error processing call webhook:", err);
    res.status(500).send("Internal server error");
  }
};

module.exports = {
  connectCall,
  callWebhook,
};