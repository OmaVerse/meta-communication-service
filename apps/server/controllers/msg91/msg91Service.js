const axios = require("axios");
const { emitEvent } = require("../../websocket");
const { UTILITY_TEMPLATES, MSG91_CONFIG } = require("./constants");

const MSG91_API_KEY = process.env.MSG91_API_KEY;
const MSG91_SENDER_ID = process.env.MSG91_SENDER_ID;

class MSG91Service {
  async sendUtilityMessage({ mobile, templateType, variables }) {
    try {
      const template = UTILITY_TEMPLATES[templateType];
      if (!template) {
        throw new Error(`Invalid template type: ${templateType}`);
      }

      const mappedVariables = {};
      template.variables.forEach((varName, index) => {
        mappedVariables[`VAR${index + 1}`] = variables[varName];
      });

      const payload = {
        flow_id: template.templateId,
        sender: MSG91_SENDER_ID,
        mobiles: `91${mobile}`,
        short_url: "1",
        ...mappedVariables
      };

      let attempt = 0;

      while (attempt < MSG91_CONFIG.MAX_RETRIES) {
        try {
          const response = await axios.post(`${MSG91_CONFIG.BASE_URL}/flow/`, payload, {
            headers: {
              authkey: MSG91_API_KEY,
              "Content-Type": "application/json"
            }
          });

          const messageId = response.data.request_id;

          emitEvent("msg91_message_sent", {
            phoneNumber: mobile,
            templateType,
            messageId,
            timestamp: new Date().toISOString()
          });

          return {
            success: true,
            messageId,
            template: templateType
          };

        } catch (err) {
          attempt++;
          if (attempt < MSG91_CONFIG.MAX_RETRIES) {
            await new Promise(resolve => setTimeout(resolve, MSG91_CONFIG.RETRY_DELAY));
            continue;
          }
          throw err;
        }
      }
    } catch (error) {
      console.error("MSG91 Service Error:", error.response?.data || error.message);
      throw new Error(`Failed to send ${templateType} message: ${error.message}`);
    }
  }

  async handleWebhookUpdate(requestId, status) {
    try {
      emitEvent("msg91_status_update", {
        messageId: requestId,
        status,
        timestamp: new Date().toISOString()
      });
      return true;
    } catch (err) {
      console.error("Webhook Error:", err);
      throw err;
    }
  }
}

module.exports = new MSG91Service();