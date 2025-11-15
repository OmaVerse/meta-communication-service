const { Router } = require("express");
const router = Router();
const smsController = require("../controllers/msg91/smsController");

const validateApiKey = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  if (!apiKey || apiKey !== process.env.MSG91_API_KEY) {
    return res.status(401).json({
      success: false,
      error: 'Invalid API key'
    });
  }
  next();
};

const validateWebhook = (req, res, next) => {
  const signature = req.headers['x-msg91-signature'];
  if (!signature) {
    return res.status(401).json({
      success: false,
      error: 'Missing webhook signature'
    });
  }
  next();
};

router.post("/send-template", validateApiKey, smsController.handleSendUtility.bind(smsController));
router.post("/webhook", validateWebhook, smsController.handleWebhook.bind(smsController));

module.exports = router;