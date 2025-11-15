const { Router } = require("express");
const router = Router();
const {
  handleSendTemplate,
  handleSendText,
  handleSendImage,
  handleSendVideo,
  handleSendAudio,
  handleSendDocument,
  handleRequestLocation,
  handleGetTemplates,
  handleSendReaction,
} = require("../controllers/whatsappMeta/whatsappMeta");
const { sendRateCard } = require("../controllers/whatsappMeta/rateCard");
const { handleSendBulkTemplate } = require("../controllers/whatsappMeta/whatsappMeta");
const { handleSendMarketingCampaign } = require("../controllers/whatsappMeta/whatsappMeta");
const { handleSendAutoTemplate } = require("../controllers/whatsappMeta/sendAutoTemplate");

router.post("/send-template", handleSendTemplate);

router.post("/send-text", handleSendText);

router.post("/send-image", handleSendImage);

router.post("/send-video", handleSendVideo);

router.post("/send-audio", handleSendAudio);

router.post("/send-document", handleSendDocument);

router.post("/send-reaction", handleSendReaction);

router.post("/request-location", handleRequestLocation);

router.get("/get-templates", handleGetTemplates);

router.post("/send-auto-template", handleSendAutoTemplate);

router.post("/send-ratecard", sendRateCard);

router.post("/send-bulk", handleSendBulkTemplate);

router.post("/send-campaign", handleSendMarketingCampaign);

module.exports = router;  