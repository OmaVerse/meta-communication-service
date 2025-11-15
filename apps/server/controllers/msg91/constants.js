const UTILITY_TEMPLATES = {
  ORDER_STATUS: {
    templateId: "666d7faad6fc054a44296c02",
    variables: ["ORDER_ID", "STATUS", "TIMESTAMP"]
  },
  PAYMENT_STATUS: {
    templateId: "your_template_id_2",
    variables: ["ORDER_ID", "AMOUNT", "STATUS"]
  },
  DELIVERY_UPDATE: {
    templateId: "your_template_id_3",
    variables: ["ORDER_ID", "STATUS", "LOCATION"]
  },
  PICKUP_SCHEDULED: {
    templateId: "your_template_id_4",
    variables: ["PICKUP_ID", "DATE", "TIME", "LOCATION"]
  }
};

const MSG91_CONFIG = {
  MAX_RETRIES: 3,
  RETRY_DELAY: 5000,
  BASE_URL: process.env.MSG91_BASE_URL || "https://control.msg91.com/api/v5"
};

module.exports = { 
  UTILITY_TEMPLATES,
  MSG91_CONFIG
};