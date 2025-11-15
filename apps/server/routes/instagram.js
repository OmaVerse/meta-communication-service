const { Router } = require("express");
const router = Router();

const { sendTextMessage } = require("../controllers/instagram/text");
const { sendImageMessage } = require("../controllers/instagram/image");
const { sendDocumentMessage } = require("../controllers/instagram/docs");
const { sendAudioMessage } = require("../controllers/instagram/audio");
const { 
  getCommentDetails, 
  hideComment, 
  deleteComment, 
  replyToComment,
  getCommentsForMedia 
} = require("../controllers/instagram/comments");
const { verifyWebhook, handleWebhookEvent } = require("../controllers/instagram/webhook");
const { sendGenericTemplate } = require("../controllers/instagram/template");

router.post("/messages/text", sendTextMessage);
router.post("/messages/image", sendImageMessage);
router.post("/messages/document", sendDocumentMessage);
router.post("/messages/audio", sendAudioMessage);

router.get("/media/:mediaId/comments", getCommentsForMedia);
router.get("/comments/:commentId", getCommentDetails);
router.patch("/comments/:commentId/hide", hideComment);
router.delete("/comments/:commentId", deleteComment);
router.post("/comments/:commentId/replies", replyToComment);

router.get("/webhook", verifyWebhook);
router.post("/webhook", handleWebhookEvent);

router.post("/messages/template", sendGenericTemplate);
module.exports = router;
