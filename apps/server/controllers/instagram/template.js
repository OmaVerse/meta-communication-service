const axios = require("axios");

const PAGE_ID = process.env.PAGE_ID;
const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN;

const sendGenericTemplate = async (req, res) => {
  const { recipientId } = req.body;

  const payload = {
    recipient: { id: recipientId }, 
    message: {
      attachment: {
        type: "template",
        payload: {
          template_type: "generic",
          elements: [
            {
              title: "Hi Shreya, your order is confirmed!",
              image_url: "https://example.com/product.jpg",
              subtitle: "Order Amount: ₹1200",
              buttons: [
                {
                  type: "web_url",
                  title: "View Order",
                  url: "https://example.com/order/123",
                },
                {
                  type: "postback",
                  title: "Need Help",
                  payload: "HELP_ORDER_123",
                },
              ],
            },
          ],
        },
      },
    },
  };

  try {
    const response = await axios.post(
      `https://graph.facebook.com/v20.0/${PAGE_ID}/messages`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${PAGE_ACCESS_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    res.json(response.data);
  } catch (error) {
    res
      .status(500)
      .json(error.response?.data || { error: error.message });
  }
};

module.exports = { sendGenericTemplate };
