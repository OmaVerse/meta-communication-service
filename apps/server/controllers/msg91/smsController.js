const msg91Service = require("./msg91Service");
const { UTILITY_TEMPLATES } = require("./constants");

function validatePhone(phone) {
  return /^[0-9]{10,12}$/.test(phone.toString());
}

class SMS91Controller {
  async handleSendUtility(req, res) {
    const { mobile, templateType, variables } = req.body;

    if (!mobile || !validatePhone(mobile)) {
      return res.status(400).json({
        success: false,
        error: 'Valid mobile number required (10-12 digits)'
      });
    }

    if (!templateType || !UTILITY_TEMPLATES[templateType]) {
      return res.status(400).json({
        success: false,
        error: `Invalid template type. Available templates: ${Object.keys(UTILITY_TEMPLATES).join(', ')}`
      });
    }

    const template = UTILITY_TEMPLATES[templateType];
    const missingVars = template.variables.filter(v => !variables || !variables[v]);
    if (missingVars.length > 0) {
      return res.status(400).json({
        success: false,
        error: `Missing required variables: ${missingVars.join(', ')}`
      });
    }

    try {
      const result = await msg91Service.sendUtilityMessage({
        mobile,
        templateType,
        variables
      });

      res.json(result);
    } catch (error) {
      console.error('Utility Controller Error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to send message'
      });
    }
  }

  async handleWebhook(req, res) {
    try {
      const { requestId, status } = req.body;
      await msg91Service.handleWebhookUpdate(requestId, status);
      res.status(200).send("OK");
    } catch (err) {
      res.status(500).json({
        success: false,
        error: err.message || 'Failed to process webhook'
      });
    }
  }
}

module.exports = new SMS91Controller();