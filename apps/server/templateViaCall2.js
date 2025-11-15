const {
  sendTemplate,
  createTemplateTrackingRecord,
  log_message,
} = require("./controllers/interakt/interakt");
const pool = require("./db2");

const DIGIT_TEMPLATE_MAP = {
  1: { templateId: "pickup_placed", variables: ["Customer"] },
  2: { templateId: "pickup_placed", variables: ["Customer"] },
  3: { templateId: "pickup_placed", variables: ["Customer"] },
};

function validatePhone(phoneNumber) {
  if (!phoneNumber) return null;
  let clean = phoneNumber
    .toString()
    .trim()
    .replace(/[\s\-\(\)]/g, "");
  if (clean.startsWith("+91")) return clean.slice(3);
  if (clean.startsWith("91") && clean.length === 12) return clean.slice(2);
  if (clean.length === 10) return clean;
  console.log(`Invalid phone format: "${phoneNumber}" -> "${clean}"`);
  return null;
}

async function digitTemplate(phoneNumber, digit) {
  const validatedPhone = validatePhone(phoneNumber);
  if (!validatedPhone)
    return { success: false, error: "Invalid phone number format" };

  try {
    const now = new Date();

    if (
      !digit ||
      digit === "null" ||
      digit === "undefined" ||
      digit.toString().trim() === ""
    ) {
      // No digit case
      const templateId = "pickup_confirmation";
      const variables = ["Customer"];
      const result = await sendTemplate(templateId, validatedPhone, variables);

      if (result.success) {
        await createTemplateTrackingRecord(
          validatedPhone,
          templateId,
          variables,
        );
        await log_message(
          validatedPhone,
          "No digit pressed in call - sent pickup_confirmation",
          "call_no_digit_response",
          templateId,
          result.messageId,
        );

        await pool.query(
          `
          INSERT INTO scalls (phone_number, reason, status, template_sent, template_success, moved_to_scalls_at)
          VALUES ($1, 'no_digit_pressed', 'pending_call', $2, $3, $4)
        `,
          [validatedPhone, templateId, result.success, now],
        );

        return { success: true, action: "no_digit_pickup_confirmation" };
      } else {
        console.error(`Failed to send fallback template:`, result.error);
        return { success: false, error: result.error };
      }
    }

    // Digit provided
    const cleanDigit = digit.toString().trim();
    let { templateId, variables } = DIGIT_TEMPLATE_MAP[cleanDigit] || {};
    templateId ??= "copy_of_cancelled";
    variables ??= ["Customer", "1", "2", "3"];

    const result = await sendTemplate(templateId, validatedPhone, variables);

    if (result.success) {
      await createTemplateTrackingRecord(validatedPhone, templateId, variables);
      await log_message(
        validatedPhone,
        `Digit ${cleanDigit} pressed in call`,
        "call_digit_response",
        templateId,
        result.messageId,
      );
      return { success: true, templateId, digit: cleanDigit };
    } else {
      await pool.query(
        `
        INSERT INTO failed_template_attempts (phone_number, template_id, variables, digit, error, source)
        VALUES ($1, $2, $3, $4, $5, 'call_digit_failed')
      `,
        [
          validatedPhone,
          templateId,
          JSON.stringify(variables),
          cleanDigit,
          result.error,
        ],
      );

      return {
        success: false,
        error: result.error,
        templateId,
        digit: cleanDigit,
      };
    }
  } catch (error) {
    console.error(`Error in digitTemplate:`, error);
    await pool.query(
      `
      INSERT INTO digit_template_errors (phone_number, digit, error, stack)
      VALUES ($1, $2, $3, $4)
    `,
      [
        phoneNumber,
        digit?.toString() || "undefined",
        error.message,
        error.stack,
      ],
    );

    return { success: false, error: error.message };
  }
}

module.exports = { digitTemplate };
