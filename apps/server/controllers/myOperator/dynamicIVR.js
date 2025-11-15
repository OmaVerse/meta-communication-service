const axios = require("axios");
const db = require("../../db2"); 

const dynamicIvrWebhook = async (req, res) => {
  try {
    const {
      uid,    
      node_id, 
      timestamp, 
      clid,      
      input,     
      company_id 
    } = req.body;

    console.log("Received Dynamic IVR Webhook:", req.body);

    if (!input) {
      const query = `
        INSERT INTO all_call_info (
          call_sid, from_number, status, direction, call_type, provider, created_time, updated_time, raw_call_data
        ) VALUES ($1, $2, $3, $4, $5, $6, NOW() AT TIME ZONE 'Asia/Kolkata', NOW() AT TIME ZONE 'Asia/Kolkata', $7)
        ON CONFLICT (call_sid) DO NOTHING;
      `;
      await db.query(query, [
        uid, 
        clid,
        'ivr-initiated', 
        'inbound',
        'ivr',
        'myoperator', 
        JSON.stringify(req.body)
      ]);
      console.log(`Initial IVR log created for call ${uid}`);
    }
    
    let ivrResponse = {};

    if (!input) {
      ivrResponse = {
        action: "tts",
        value: "Welcome. Press 1 to speak with our sales team. Press 2 to hang up.",
        operation: "jump-node",
        operation_data: {
            node_id: node_id
        }
      };
    } else if (input === '1') {
      const agentQuery = "SELECT id FROM agents WHERE role = 'AGENT'";
      const { rows: agents } = await db.query(agentQuery);
      
      const agentIds = agents.map(agent => agent.id);

      if (agentIds.length > 0) {
        ivrResponse = {
          action: "tts",
          value: "Connecting you to the sales team now. Please wait.",
          operation: "dial-users",
          operation_data: {
            data: agentIds,
            dial_method: "serial"
          }
        };
      } else {
        ivrResponse = {
          action: "tts",
          value: "Sorry, no agents are available at the moment. Please try again later.",
          operation: "hangup"
        };
      }
    } else if (input === '2') {
      ivrResponse = {
        action: "tts",
        value: "Thank you for calling. Goodbye.",
        operation: "hangup"
      };
    } else {
       ivrResponse = {
        action: "tts",
        value: "You have pressed an invalid key. Please try again.",
        operation: "jump-node",
        operation_data: {
            node_id: node_id
        }
      };
    }

    console.log("Sending IVR Response:", ivrResponse);
    return res.status(200).json(ivrResponse);

  } catch (error) {
    console.error('Dynamic IVR Webhook failed:', error.message);
    return res.status(500).json({ success: false, message: 'An internal server error occurred.' });
  }
};

module.exports = {
  dynamicIvrWebhook,
};