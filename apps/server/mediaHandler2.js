const axios = require("axios");

const INTERAKT_API_URL = "https://api.interakt.ai/v1/public/message/";

function getMediaMessage(message, mediaType, fileName) {
  let mediaMessage;

  if (message && message !== "None") {
    mediaMessage = message;
  } else {
    switch (mediaType?.toLowerCase()) {
      case "image":
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
        mediaMessage = "Image received";
        break;
      case "video":
      case "mp4":
      case "avi":
      case "mov":
        mediaMessage = "Video received";
        break;
      case "audio":
      case "mp3":
      case "wav":
      case "ogg":
      case "voice":
        mediaMessage = "Audio received";
        break;
      case "document":
      case "pdf":
      case "doc":
      case "docx":
      case "txt":
      case "xls":
      case "xlsx":
        mediaMessage = fileName
          ? `Document received: ${fileName}`
          : "Document received";
        break;
      default:
        mediaMessage = `Media received (${mediaType})`;
    }
  }

  return mediaMessage;
}

async function sendImageMessage(
  phoneNumber,
  imageUrl,
  caption = "",
  accessToken,
) {
  const payload = {
    countryCode: "+91",
    phoneNumber: phoneNumber.toString(),
    callbackData: "image-message",
    type: "Image",
    data: {
      message: caption,
      mediaUrl: imageUrl,
      filename: "image.jpg",
    },
  };

  try {
    const response = await axios.post(INTERAKT_API_URL, payload, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${accessToken}`,
      },
    });

    console.log(`Image message sent successfully to ${phoneNumber}`);
    return {
      success: true,
      data: response.data,
      messageId: response.data?.message_id || response.data?.id || null,
    };
  } catch (err) {
    console.error(
      `Failed to send image message to ${phoneNumber}:`,
      err.response?.data || err.message,
    );
    return { success: false, error: err.response?.data || err.message };
  }
}

async function sendDocumentMessage(
  phoneNumber,
  documentUrl,
  fileName,
  caption = "",
  accessToken,
) {
  const payload = {
    countryCode: "+91",
    phoneNumber: phoneNumber.toString(),
    callbackData: "document-message",
    type: "Document",
    data: {
      message: caption,
      mediaUrl: documentUrl,
      filename: fileName,
    },
  };

  try {
    const response = await axios.post(INTERAKT_API_URL, payload, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${accessToken}`,
      },
    });

    console.log(`Document message sent successfully to ${phoneNumber}`);
    return {
      success: true,
      data: response.data,
      messageId: response.data?.message_id || response.data?.id || null,
    };
  } catch (err) {
    console.error(
      `Failed to send document message to ${phoneNumber}:`,
      err.response?.data || err.message,
    );
    return { success: false, error: err.response?.data || err.message };
  }
}

async function sendVideoMessage(
  phoneNumber,
  videoUrl,
  caption = "",
  accessToken,
) {
  const payload = {
    countryCode: "+91",
    phoneNumber: phoneNumber.toString(),
    callbackData: "video-message",
    type: "Video",
    data: {
      message: caption,
      mediaUrl: videoUrl,
      filename: "video.mp4",
    },
  };

  try {
    const response = await axios.post(INTERAKT_API_URL, payload, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${accessToken}`,
      },
    });

    console.log(`Video message sent successfully to ${phoneNumber}`);
    return {
      success: true,
      data: response.data,
      messageId: response.data?.message_id || response.data?.id || null,
    };
  } catch (err) {
    console.error(
      `Failed to send video message to ${phoneNumber}:`,
      err.response?.data || err.message,
    );
    return { success: false, error: err.response?.data || err.message };
  }
}

async function sendAudioMessage(
  phoneNumber,
  audioUrl,
  caption = "",
  accessToken,
) {
  const payload = {
    countryCode: "+91",
    phoneNumber: phoneNumber.toString(),
    callbackData: "audio-message",
    type: "Audio",
    data: {
      message: caption,
      mediaUrl: audioUrl,
      filename: "audio.mp3",
    },
  };

  try {
    const response = await axios.post(INTERAKT_API_URL, payload, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${accessToken}`,
      },
    });

    console.log(`Audio message sent successfully to ${phoneNumber}`);
    return {
      success: true,
      data: response.data,
      messageId: response.data?.message_id || response.data?.id || null,
    };
  } catch (err) {
    console.error(
      `Failed to send audio message to ${phoneNumber}:`,
      err.response?.data || err.message,
    );
    return { success: false, error: err.response?.data || err.message };
  }
}

module.exports = {
  getMediaMessage,
  sendImageMessage,
  sendDocumentMessage,
  sendVideoMessage,
  sendAudioMessage,
};
