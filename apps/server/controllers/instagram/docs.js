const axios = require('axios');
require('dotenv').config();
const logInstaMessage = require('./logInstaMessages');

const INSTAGRAM_API_BASE_URL = 'https://graph.facebook.com/v18.0';
const ACCESS_TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN;
const INSTAGRAM_ACCOUNT_ID = process.env.INSTAGRAM_ACCOUNT_ID;

const sendDocumentMessage = async (req, res) => {
    const { recipient_id, file_url } = req.body;

    if (!recipient_id || !file_url) {
        return res.status(400).json({
            success: false,
            error: 'recipient_id and file_url are required'
        });
    }

    try {
        const url = `${INSTAGRAM_API_BASE_URL}/${INSTAGRAM_ACCOUNT_ID}/messages`;

        const payload = {
            recipient: { id: recipient_id },
            message: {
                attachment: {
                    type: 'file',
                    payload: {
                        url: file_url,
                        is_reusable: true
                    }
                }
            }
        };

        const response = await axios.post(url, payload, {
            headers: {
                'Authorization': `Bearer ${ACCESS_TOKEN}`,
                'Content-Type': 'application/json'
            }
        });

        const messageId =
            response.data?.messages?.[0]?.id || response.data?.message_id || null;

        await logInstaMessage(
            recipient_id,
            'document',
            null,
            file_url,
            messageId,
            'success'
        );

        res.json({
            success: true,
            message: 'Document sent successfully',
            message_id: messageId,
            data: response.data
        });
    } catch (error) {
        console.error('Error sending document:', error.response?.data || error.message);

        await logInstaMessage(
            recipient_id,
            'document',
            null,
            file_url,
            null,
            'failed',
            error.response?.data?.error?.message || error.message
        );

        res.status(500).json({
            success: false,
            error: error.response?.data || error.message
        });
    }
};

module.exports = { sendDocumentMessage };
