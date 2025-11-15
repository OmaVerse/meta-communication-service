const db = require('../../db2');
const reviewFlowService = require('./reviewFlow'); 
const { sendTextMessage } = require('./whatsappMeta');

const phoneIdMap = {
    9773598346: "721970827666732",
};

async function startReviewFlow(phoneNumber, fromPhone) {
    const phoneId = phoneIdMap[fromPhone];
    if (!phoneId) {
        console.error(`No Phone ID found for 'fromPhone': ${fromPhone}`);
        return;
    }
    console.log(`Starting review flow for ${phoneNumber}`);
    
    await db.query('DELETE FROM review_flows WHERE phone_number = $1', [phoneNumber]);
    
    await db.query(
        'INSERT INTO review_flows (phone_number, current_step, review_data) VALUES ($1, $2, $3)',
        [phoneNumber, 'AWAITING_RATING', '{}']
    );

    const ratingMessage = reviewFlowService.generateRatingSelectionMessage();
    await reviewFlowService.sendWhatsAppMessage(phoneNumber, phoneId, ratingMessage);
}

async function handleUserMessage(message, fromPhone) {
    const phoneNumber = message.from?.slice(2);
    const { rows } = await db.query('SELECT * FROM review_flows WHERE phone_number = $1 LIMIT 1', [phoneNumber]);
    const flowState = rows[0];

    if (!flowState) {
        return false;
    }

    console.log(`Handling review flow message for ${phoneNumber} at step ${flowState.current_step}`);
    
    switch (flowState.current_step) {
        case 'AWAITING_RATING':
            if (message.interactive?.list_reply?.id) {
                console.log("rating check");
                await handleRatingStep(phoneNumber, fromPhone, message.interactive.list_reply.id, flowState);
                
            }
            break;
        case 'AWAITING_FEEDBACK':
            if (message.text?.body) {
                await handleFeedbackStep(phoneNumber, fromPhone, message.text.body, flowState);
            }
            break;
    }
    return true;
}

async function handleRatingStep(phoneNumber, fromPhone, ratingId, flowState) {
    const rating = parseInt(ratingId.split('_')[1], 10);
    const phoneId = phoneIdMap[fromPhone];

    if (isNaN(rating)) {
        await sendTextMessage(phoneNumber, "Sorry, that was an invalid selection. Please try again.", phoneId);
        return;
    }

    const updatedData = { ...flowState.review_data, rating };
    
    await db.query(
        'UPDATE review_flows SET current_step = $1, review_data = $2 WHERE id = $3',
        ['AWAITING_FEEDBACK', JSON.stringify(updatedData), flowState.id]
    );
    
    await sendTextMessage(phoneNumber, "Thank you for the rating! Please describe your experience in a few words.", phoneId);
}

async function handleFeedbackStep(phoneNumber, fromPhone, feedback, flowState) {
    const rating = flowState.review_data.rating;
    const phoneId = phoneIdMap[fromPhone];
    
    await db.query(
        'INSERT INTO user_reviews (phone_number, rating, feedback) VALUES ($1, $2, $3)',
        [phoneNumber, rating, feedback]
    );

    await sendTextMessage(phoneNumber, "We appreciate your feedback. It will help us improve our service. Thank you!", phoneId);
    
    await db.query('DELETE FROM review_flows WHERE id = $1', [flowState.id]);
}

module.exports = {
    startReviewFlow,
    handleUserMessage,
};