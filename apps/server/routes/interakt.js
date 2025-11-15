const { Router } = require("express");
const router = Router();
const {
  handleSendTemplate,
  handleWebhook,
  handleReassignAgent,
  handleCloseChat,
  handleSendText,
  handleSendImage,
  handleSendDocument,
  handleSendAudio,
  handleSendVideo,
  handleMessageStatusOfPhoneNo,
  handleTrackingPhone,
  // handleUnresponsiveUser,
  handleMessage,
  handleChat,
  handleSearch,
  handleChatAvailable,
  getTemplates,
} = require("../controllers/interakt/interakt");

router.post("/send-template", handleSendTemplate);

router.post("/webhook/interakt", handleWebhook);

router.post("/reassign-agent", handleReassignAgent);

router.post("/close-chat", handleCloseChat);

router.post("/send-text", handleSendText);

router.post("/send-image", handleSendImage);

router.post("/send-document", handleSendDocument);

router.post("/send-audio", handleSendAudio);

router.post("/send-video", handleSendVideo);

router.get("/message-status/:phoneNumber", handleMessageStatusOfPhoneNo);

router.get("/tracking-status/:phoneNumber", handleTrackingPhone);

// router.post("/check-unresponsive", handleUnresponsiveUser);

router.get("/message", handleMessage);

router.get("/chat", handleChat);

router.get("/search", handleSearch);

router.put("/agent/chat-available", handleChatAvailable);

router.get("/get-templates", getTemplates);

module.exports = router;
