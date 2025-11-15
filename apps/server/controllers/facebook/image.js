require("dotenv").config();
const axios = require("axios");
const db = require("../../db2");

const PAGE_ACCESS_TOKEN = process.env.FB_PAGE_ACCESS_TOKEN;

const sendImageMessage = async function (recipientId, imageUrl) {
  try {
    const response = await axios.post(
      `https://graph.facebook.com/v20.0/me/messages?access_token=${PAGE_ACCESS_TOKEN}`,
      {
        recipient: { id: recipientId },
        message: {
          attachment: {
            type: "image",
            payload: { url: imageUrl, is_reusable: true }
          }
        }
      }
    );

    const messageId = response.data.message_id;

    const insertQuery = `
      INSERT INTO facebook_messages
        (sender_id, recipient_id, message_id, message_type, media_url, status)
      VALUES
        ($1, $2, $3, $4, $5, $6)
      RETURNING id
    `;

    const values = [
      "PAGE_ID",            
      recipientId,          
      messageId,            
      "image",              
      imageUrl,             
      "sent"                
    ];

    const { rows } = await db.query(insertQuery, values);
    console.log("Image message stored in DB:", rows[0].id);

    return messageId;

  } catch (error) {
    console.error("Error sending image:", error.response?.data || error.message);

    const insertQuery = `
      INSERT INTO facebook_messages
        (sender_id, recipient_id, message_type, media_url, status)
      VALUES
        ($1, $2, $3, $4, $5)
    `;

    const values = [
      "PAGE_ID",
      recipientId,
      "image",
      imageUrl,
      "failed"
    ];

    await db.query(insertQuery, values);
    throw error;
  }
}


module.exports = { sendImageMessage };
