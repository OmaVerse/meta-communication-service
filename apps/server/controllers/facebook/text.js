const axios = require('axios');
require('dotenv').config();
const db = require('../../db2');

const FB_API_BASE_URL = 'https://graph.facebook.com/v18.0';
const PAGE_ACCESS_TOKEN = process.env.FB_PAGE_ACCESS_TOKEN;

const sendFacebookText = async (req, res) => {
    const { recipient_id, text } = req.body;

    if (!recipient_id || !text) {
        return res.status(400).json({
            success: false,
            error: 'recipient_id and text are required'
        });
    }

    try {
        const url = `${FB_API_BASE_URL}/me/messages?access_token=${PAGE_ACCESS_TOKEN}`;

        const payload = {
            recipient: { id: recipient_id },
            message: { text }
        };

        const response = await axios.post(url, payload, {
            headers: { 'Content-Type': 'application/json' }
        });

        const messageId = response.data?.message_id || null;

        // log to DB (SQL insert)
        const insertQuery = `
            INSERT INTO facebook_messages 
            (sender_id, recipient_id, message_id, message_type, message_text, media_url, status, created_at, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6, 'sent', NOW(), NOW())
            RETURNING id
        `;

        await db.query(insertQuery, [
            null,             // sender_id is null because this is outgoing
            recipient_id,
            messageId,
            'text',
            text,
            null
        ]);

        res.json({
            success: true,
            message: 'Text message sent successfully',
            message_id: messageId,
            data: response.data
        });
    } catch (error) {
        console.error('Error sending FB text:', error.response?.data || error.message);

        res.status(500).json({
            success: false,
            error: error.response?.data || error.message
        });
    }
};

module.exports = { sendFacebookText };
