const axios = require("axios");

async function sendTypingEvent(messageId) {
    const url = `https://graph.facebook.com/v23.0/721970827666732/messages`;

    const body = {
        messaging_product: "whatsapp",
        status: "read",
        message_id: messageId,
        typing_indicator: {
            type: "text",
        },
    };

    try {
        const response = await axios.post(url, body, {
            headers: {
                Authorization: `Bearer ${process.env.META_ACCESS_TOKEN}`,
                "Content-Type": "application/json",
            },
        });

        console.log("Typing event sent successfully:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error sending typing event:", error.response?.data || error.message);
        throw error;
    }
}


module.exports = {
    sendTypingEvent
}
