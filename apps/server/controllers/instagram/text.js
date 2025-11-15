const axios = require('axios');
require('dotenv').config();
const logInstaMessage = require('./logInstaMessages');

const GRAPH_API = 'https://graph.facebook.com/v18.0';
const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN; 
const INSTAGRAM_ACCOUNT_ID = process.env.INSTAGRAM_ACCOUNT_ID;

async function sendTextMessage(req, res) {
  const { recipient_id, text } = req.body;
  if (!recipient_id || !text) {
    return res.status(400).json({ success: false, error: 'recipient_id and text required' });
  }

  const url = `${GRAPH_API}/me/messages`;

  const payload = {
    recipient: { id: recipient_id },
    message: { text },
    messaging_type: 'RESPONSE',
  };

  try {
    const r = await axios.post(url, payload, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${PAGE_ACCESS_TOKEN}`,
      },
    });

    const messageId = r.data?.message_id || null;

    await logInstaMessage({
      recipientId: recipient_id,
      senderId: INSTAGRAM_ACCOUNT_ID,
      messageType: 'text',
      messageText: text,
      mediaUrl: null,
      messageId,
      direction: 'outgoing',
      status: 'success'
    });

    return res.json({ success: true, data: r.data });
  } catch (err) {
    console.error('sendTextMessage error:', err.response?.data || err.message);

    await logInstaMessage({
      recipientId: recipient_id,
      senderId: INSTAGRAM_ACCOUNT_ID,
      messageType: 'text',
      messageText: text,
      mediaUrl: null,
      messageId: null,
      direction: 'outgoing',
      status: 'failed',
      errorMessage: err.response?.data || err.message
    });

    return res.status(500).json({ success: false, error: err.response?.data || err.message });
  }
}

module.exports = { sendTextMessage };