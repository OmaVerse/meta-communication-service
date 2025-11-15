const axios = require('axios');
require("dotenv").config();
const META_ACCESS_TOKEN = process.env.META_ACCESS_TOKEN;

const phoneIdMap = {
    //phoneno. : phoen
    9773598346: "721970827666732",
};

const flows = {
    "ask_pincode": {
        "type": "text",
        "body": {
            "text": "Welcome! \nTo get started, please enter your 6-digit pincode so we can check if we serve your area."
        }
    },
    "pincode_not_operational": {
        "type": "text",
        "body": {
            "text": "We're sorry! \nIt looks like we don't currently operate in your area. We're expanding quickly, so please check back soon!"
        }
    },
    "ask_location": {
        "type": "location_request_message",
        "body": {
            "text": "Great, we serve your area! Please share your location so we can find the nearest service provider for you."
        },
        "action": {
            "name": "send_location"
        }
    },
    "ask_name": {
        "type": "text",
        "body": {
            "text": "Almost there! Just one last thing. What is your full name?"
        }
    }
};


async function sendWhatsAppMessage(recipientNumber, fromPhone, messageData) {
    const phoneId = phoneIdMap[fromPhone];
    const url = `https://graph.facebook.com/v19.0/${phoneId}/messages`;
    const payload = {
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: `91${recipientNumber}`,
        ...messageData
    };
    try {
        const response = await axios.post(url, payload, {
            headers: {
                'Authorization': `Bearer ${META_ACCESS_TOKEN}`,
                'Content-Type': 'application/json'
            }
        });
        console.log('WhatsApp message sent successfully:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error sending WhatsApp message:', error.response?.data?.error || error.message);
        throw error;
    }
}

function generateDateSelectionMessage() {
    const rows = [];
    const today = new Date();
    for (let i = 1; i <= 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        rows.push({
            id: `date_${date.toISOString().split('T')[0]}`,
            title: date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })
        });
    }
    return {
        type: "list",
        header: { type: "text", text: "Select a Date" },
        body: { text: "Please choose a convenient date for your service." },
        action: {
            button: "Choose Date",
            sections: [{ title: "Available Dates", rows }]
        }
    };
}

function generateSlotSelectionMessage(slots) {
    const rows = slots.map((slot, i)=> ({
        id: `slot_${slot.availableSlot}`,
        title: slot.availableSlot,
        description: `${slot.noOfSlots} slots available`
    }));
    return {
        type: "list",
        header: { type: "text", text: "Select a Time Slot" },
        body: { text: "Now, please pick a time that works best for you." },
        action: {
            button: "Choose Time",
            sections: [{ title: "Available Slots", rows }]
        }
    };
}

module.exports = {
    sendWhatsAppMessage,
    flows,
    generateDateSelectionMessage,
    generateSlotSelectionMessage
};