const { Router } = require("express");
const router = Router();

const { sendFacebookText } = require("../controllers/facebook/text");
const { sendImageMessage } = require("../controllers/facebook/image");
const { verifyWebhook, handleWebhookEvent } = require("../controllers/facebook/webhook");

router.post("/messages/text", sendFacebookText);
router.post("/messages/image", sendImageMessage);
router.get("/webhook", verifyWebhook);
router.post("/webhook", handleWebhookEvent);

module.exports = router;
