const axios = require('axios');
require("dotenv").config();

const META_ACCESS_TOKEN = process.env.META_ACCESS_TOKEN;

function formatPhoneNumber(phoneNumber) {
    const cleaned = phoneNumber.replace(/\D/g, "");
    if (!cleaned.startsWith("91")) {
        return `91${cleaned}`;
    }
    return cleaned;
}

const sendWhatsAppMessage = async (phoneNumber, fromPhoneId, messagePayload) => {
    const url = `https://graph.facebook.com/v19.0/${fromPhoneId}/messages`;
    const headers = {
        'Authorization': `Bearer ${META_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
    };
    const body = {
        messaging_product: "whatsapp",
        to: formatPhoneNumber(phoneNumber),
        ...messagePayload
    };

    try {
        const response = await axios.post(url, body, { headers });
        return { success: true, data: response.data };
    } catch (error) {
        console.error("Error sending WhatsApp message:", error.response ? error.response.data : error.message);
        return { success: false, error: error.response ? error.response.data : error.message };
    }
};

const generateRatingSelectionMessage = () => {
    return {
        type: 'interactive',
        interactive: {
            type: 'list',
            header: {
                type: 'text',
                text: 'Rate Your Experience'
            },
            body: {
                text: 'We value your feedback! Please select a rating from 1 (Poor) to 5 (Excellent).'
            },
            footer: {
                text: 'Thank you!'
            },
            action: {
                button: 'Choose a rating',
                sections: [
                    {
                        title: 'Rating',
                        rows: [
                            { id: 'rating_1', title: '⭐', description: 'Poor' },
                            { id: 'rating_2', title: '⭐⭐', description: 'Not Good' },
                            { id: 'rating_3', title: '⭐⭐⭐', description: 'Okay' },
                            { id: 'rating_4', title: '⭐⭐⭐⭐', description: 'Good' },
                            { id: 'rating_5', title: '⭐⭐⭐⭐⭐', description: 'Excellent' }
                        ]
                    }
                ]
            }
        }
    };
};

module.exports = {
    sendWhatsAppMessage,
    generateRatingSelectionMessage
};