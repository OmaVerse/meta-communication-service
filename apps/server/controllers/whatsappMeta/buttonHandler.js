const { sendTemplate } = require("./whatsappMeta");

const TEMPLATE_MAPPINGS = {
  cancel: {
    templateName: "cancellation_confirmation",
    variables: ["customer_name", "order_id", "refund_time"],
  },
  confirm: {
    templateName: "order_confirmation",
    variables: ["customer_name", "order_id", "delivery_date"],
  },
  reschedule: {
    templateName: "reschedule_appointment",
    variables: ["customer_name", "old_date", "new_date"],
  },
  support: {
    templateName: "customer_support",
    variables: ["customer_name", "ticket_id"],
  },
  track_order: {
    templateName: "order_tracking",
    variables: ["customer_name", "order_id", "tracking_url"],
  },
};

async function handleButtonPress(buttonPressed, phoneNumber, phoneId, wabaId, agentId, variableValues = {}) {
  try {
    const templateConfig = TEMPLATE_MAPPINGS[buttonPressed];

    if (!templateConfig) {
      throw new Error(`No template mapping found for button: ${buttonPressed}`);
    }

    const populatedVariables = templateConfig.variables.map((key) => {
      if (!variableValues[key]) {
        throw new Error(`Missing value for variable: ${key}`);
      }
      return variableValues[key];
    });

    console.log(`Button "${buttonPressed}" pressed. Sending template:`);

    const result = await sendTemplate(
      templateConfig.templateName,
      phoneNumber,
      populatedVariables,
      agentId,
      phoneId,
      wabaId
    );

    console.log("Template sent successfully:", result);
    return {
      success: true,
      message: "Template sent successfully",
      data: result,
    };
  } catch (error) {
    console.error("Error handling button press:", error.message);
    return {
      success: false,
      message: error.message,
      error,
    };
  }
}

module.exports = { handleButtonPress };
