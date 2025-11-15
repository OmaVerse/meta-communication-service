const axios = require('axios');
require('dotenv').config();
const logInstaMessage = require('./logInstaMessages');

const MESSENGER_API_BASE_URL = 'https://graph.facebook.com/v18.0';
const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN; 
const INSTAGRAM_ACCOUNT_ID = process.env.INSTAGRAM_ACCOUNT_ID;

const sendImageMessage = async (req, res) => {
  const { recipient_id, image_url, caption } = req.body;

  if (!recipient_id || !image_url) {
    return res.status(400).json({
      success: false,
      error: 'recipient_id and image_url are required',
    });
  }

  const url = `${MESSENGER_API_BASE_URL}/me/messages`;

  try {
    const payload = {
      recipient: { id: recipient_id },
      message: {
        attachment: {
          type: 'image',
          payload: {
            url: image_url,
          },
        },
      },
    };

    if (caption) {
      await sendText(recipient_id, caption, PAGE_ACCESS_TOKEN);
    }

    const response = await axios.post(url, payload, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${PAGE_ACCESS_TOKEN}`,
      },
    });

    const messageId = response.data?.message_id || null;

    await logInstaMessage({
      recipientId: recipient_id,
      senderId: INSTAGRAM_ACCOUNT_ID,
      messageType: 'image',
      messageText: caption || null,
      mediaUrl: image_url,
      messageId,
      direction: 'outgoing',
      status: 'success',
    });

    res.json({
      success: true,
      message: 'Image message sent successfully',
      message_id: messageId,
      data: response.data,
    });
  } catch (error) {
    console.error('Error sending image:', error.response?.data?.error?.message || error.message);

    await logInstaMessage({
      recipientId: recipient_id,
      senderId: INSTAGRAM_ACCOUNT_ID,
      messageType: 'image',
      messageText: caption || null,
      mediaUrl: image_url,
      messageId: null,
      direction: 'outgoing',
      status: 'failed',
      errorMessage: error.response?.data?.error?.message || error.message,
    });

    res.status(500).json({
      success: false,
      error: error.response?.data?.error?.message || error.message,
    });
  }
};

const sendText = async (recipientId, text, accessToken) => {
  const payload = {
    recipient: { id: recipientId },
    message: { text: text },
  };

  await axios.post(`${MESSENGER_API_BASE_URL}/me/messages`, payload, {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
    },
  });
};

module.exports = { sendImageMessage };