const db = require('../../db2');
const pickupApiService = require('./pickupApiService');
const whatsappService = require('./flow');
const { sendTextMessage, sendLocationRequest } = require('./whatsappMeta');
const phoneIdMap = {
    9773598346: "721970827666732",
};

async function startPickupFlow(phoneNumber, fromPhone) {
    console.log(phoneNumber, fromPhone)
    const phoneId = phoneIdMap[fromPhone]
    console.log(`Starting pickup flow for ${phoneNumber}`);
    await db.query('DELETE FROM pickup_flows WHERE phone_number = $1', [phoneNumber]);
    await db.query(
        'INSERT INTO pickup_flows (phone_number, current_step, pickup_data) VALUES ($1, $2, $3)',
        [phoneNumber, 'AWAITING_PINCODE', '{}']
    );

    await sendTextMessage(phoneNumber, "Please enter your pincode", phoneId)
}

async function handleUserMessage(message, fromPhone) {
    const phoneNumber = message.from?.slice(2);
    const { rows } = await db.query('SELECT * FROM pickup_flows WHERE phone_number = $1 LIMIT 1', [phoneNumber]);
    const flowState = rows[0];

    if (!flowState) return false;

    console.log(`Handling flow message for ${phoneNumber} at step ${flowState.current_step}`);
    switch (flowState.current_step) {
        case 'AWAITING_PINCODE':
            await handlePincodeStep(phoneNumber, fromPhone, message.text.body, flowState);
            break;
        case 'AWAITING_LOCATION':
            if (message.type === 'location') {
                await handleLocationStep(phoneNumber, fromPhone, message.location, flowState);
            }
            break;
        case 'AWAITING_ADDRESS':
            await handleAddressStep(phoneNumber, fromPhone, message.text.body, flowState);
            break;
        case 'AWAITING_DATE':
            if (message.interactive?.list_reply?.id) {
                await handleDateStep(phoneNumber, fromPhone, message.interactive.list_reply.id, flowState);
            }
            break;
        case 'AWAITING_SLOT':
            if (message.interactive?.list_reply?.id) {
                await handleSlotStep(phoneNumber, fromPhone, message.interactive.list_reply.id, flowState);
            }
            break;
        case 'AWAITING_NAME':
            await handleNameStep(phoneNumber, fromPhone, message.text.body, flowState);
            break;
    }
    return true;
}

async function handlePincodeStep(phoneNumber, fromPhone, pincode, flowState) {
    if (!/^\d{6}$/.test(pincode)) {
        await whatsappService.sendWhatsAppMessage(phoneNumber, fromPhone, { type: 'text', text: { body: "Invalid pincode. Please enter a valid 6-digit pincode." } });
        return;
    }

    const phoneId = phoneIdMap[fromPhone];
    const isOperational = await pickupApiService.checkPincode(pincode);

    if (isOperational) {
        const draftPickup = await pickupApiService.createDraftPickup(phoneNumber);
        console.log(draftPickup)
        const pickupData = draftPickup.data
        await db.query(
            'UPDATE pickup_flows SET current_step = $1, pickup_id = $2, pickup_data = $3 WHERE id = $4',
            ['AWAITING_LOCATION', pickupData.pickupId, JSON.stringify({ pincode }), flowState.id]
        );
        await sendLocationRequest(phoneNumber, fromPhone, "Please share your location.");
    } else {
        await sendTextMessage(phoneNumber, "We're sorry! \nIt looks like we don't currently operate in your area. We're expanding quickly, so please check back soon!", phoneId);
        await db.query('DELETE FROM pickup_flows WHERE id = $1', [flowState.id]);
    }
}
async function handleLocationStep(phoneNumber, fromPhone, location, flowState) {
    const updatedData = { ...flowState.pickup_data, location };
    await db.query(
        'UPDATE pickup_flows SET current_step = $1, pickup_data = $2 WHERE id = $3',
        ['AWAITING_ADDRESS', JSON.stringify(updatedData), flowState.id]
    );
    const phoneId = phoneIdMap[fromPhone];
    await sendTextMessage(phoneNumber, "Please enter your address", phoneId);
}
async function handleAddressStep(phoneNumber, fromPhone, address, flowState) {
    const updatedData = { ...flowState.pickup_data, address };
    await db.query(
        'UPDATE pickup_flows SET current_step = $1, pickup_data = $2 WHERE id = $3',
        ['AWAITING_DATE', JSON.stringify(updatedData), flowState.id]
    );
    const dateMessage = whatsappService.generateDateSelectionMessage();
    await whatsappService.sendWhatsAppMessage(phoneNumber, fromPhone, { type: 'interactive', interactive: dateMessage });
}

async function handleDateStep(phoneNumber, fromPhone, dateId, flowState) {
    const selectedDate = dateId.replace('date_', '');
    const pincode = flowState.pickup_data.pincode;
    const slots = await pickupApiService.getAvailableSlots(pincode, selectedDate);
    console.log(slots)
    if (slots && slots.length > 0) {
        const updatedData = { ...flowState.pickup_data, date: selectedDate };
        await db.query(
            'UPDATE pickup_flows SET current_step = $1, pickup_data = $2 WHERE id = $3',
            ['AWAITING_SLOT', JSON.stringify(updatedData), flowState.id]
        );
        const slotMessage = whatsappService.generateSlotSelectionMessage(slots);
        await whatsappService.sendWhatsAppMessage(phoneNumber, fromPhone, { type: 'interactive', interactive: slotMessage });
    } else {
        await whatsappService.sendWhatsAppMessage(phoneNumber, fromPhone, { type: 'text', text: { body: "Sorry, no slots are available for this date. Please choose another date." } });
        const dateMessage = whatsappService.generateDateSelectionMessage();
        await whatsappService.sendWhatsAppMessage(phoneNumber, fromPhone, { type: 'interactive', interactive: dateMessage });
    }
}

async function handleSlotStep(phoneNumber, fromPhone, slotId, flowState) {
    const selectedSlot = slotId.replace('slot_', '');
    const updatedData = { ...flowState.pickup_data, slot: selectedSlot };
    await db.query(
        'UPDATE pickup_flows SET current_step = $1, pickup_data = $2 WHERE id = $3',
        ['AWAITING_NAME', JSON.stringify(updatedData), flowState.id]
    );
    const phoneId = phoneIdMap[fromPhone];
    await sendTextMessage(phoneNumber, "Please enter your name", phoneId);
}

async function handleNameStep(phoneNumber, fromPhone, name, flowState) {
    const pickupData = { ...flowState.pickup_data, name };
    const finalPickupData = {
        name: pickupData.name,
        mobileNo: phoneNumber,
        pincode: pickupData.pincode,
        address: pickupData.address,
        coordinates: {
            latitude: pickupData.location.latitude,
            longitude: pickupData.location.longitude
        },
        date: pickupData.date,
        slot: pickupData.slot,
        status: "DRAFT",
    };
    await pickupApiService.updatePickup(flowState.pickup_id, finalPickupData);
    const confirmedPickup = await pickupApiService.getPickup(flowState.pickup_id);
    const confirmationMessage = `Thank you, ${confirmedPickup.name}! Your pickup is confirmed.\n\n*Details:*\nID: ${confirmedPickup.pickupId}\nPhone: ${confirmedPickup.mobileNo}\nAddress: ${confirmedPickup.address}\nDate: ${confirmedPickup.date}\nSlot: ${confirmedPickup.slot}\nPincode: ${confirmedPickup.pincode}`;
    await sendTextMessage(phoneNumber, confirmationMessage, phoneIdMap[fromPhone]);
    await db.query('DELETE FROM pickup_flows WHERE id = $1', [flowState.id]);
}

module.exports = {
    startPickupFlow,
    handleUserMessage,
};