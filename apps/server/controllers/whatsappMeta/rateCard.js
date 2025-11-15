const axios = require("axios");
const { handleSendTemplate } = require("./whatsappMeta");

async function getProductVariables() {
    try {
      const { data } = await axios.get("https://backend.jobairoin.com/products/all");
  
      const products = data.data || [];
  
      const productMap = {};
      products.forEach((p) => {
        if (p.name) {
          productMap[p.name.toLowerCase()] = p.price;
        }
      });
  
      const variables = [
        productMap["newspaper"],
        productMap["books"],
        productMap["plastic"],  
        productMap["cardboard"],
        productMap["clothes"],
        productMap["iron"],
        productMap["aluminium"],
        productMap["brass"],
        productMap["copper"],
      ].map((v) => String(v || "-"));
  
      return variables;
    } catch (err) {
      console.error("[Product API Error]", err.message);
      throw err;
    }
  }
  
const sendRateCard = async (req, res) => {
  try {
    const { phoneNumber, agentId, fromPhone } = req.body;

    if (!phoneNumber || !agentId || !fromPhone) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: phoneNumber, agentId, fromPhone",
      });
    }

    const variables = await getProductVariables();

    req.body = {
      template_id: "ratecard",
      phoneNumber,
      variables,
      agentId,
      fromPhone,
    };

    return handleSendTemplate(req, res);
  } catch (err) {
    console.error("[RateCard Error]", err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};

module.exports = {
  sendRateCard,
};
