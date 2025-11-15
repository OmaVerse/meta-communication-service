const axios = require("axios");
const db = require("../../db2");
require("dotenv").config();

const INSTAGRAM_API_BASE_URL = "https://graph.facebook.com/v18.0";
const ACCESS_TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN;

/**
 * Save Instagram Comment in DB
 */
async function saveInstaComment(comment) {
  try {
    const query = `
      INSERT INTO insta_comment 
      (commentId, mediaId, parentId, senderId, text, mentionedUser, likeCount, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      ON DUPLICATE KEY UPDATE 
        mediaId = VALUES(mediaId),
        parentId = VALUES(parentId),
        senderId = VALUES(senderId),
        text = VALUES(text),
        mentionedUser = VALUES(mentionedUser),
        likeCount = VALUES(likeCount),
        updatedAt = NOW()
    `;

    const values = [
      comment.commentId,
      comment.mediaId,
      comment.parentId,
      comment.senderId,
      comment.text,
      comment.mentionedUser,
      comment.likeCount,
    ];

    await db.query(query, values);
  } catch (err) {
    console.error("[Instagram Save Comment Error]", err.message);
  }
}

/**
 * Get all comments for a particular Media (Post)
 */
const getCommentsForMedia = async (req, res) => {
  const { mediaId } = req.params;
  const fields =
    req.query.fields ||
    "id,text,from,username,timestamp,like_count,replies{id,text,from,username,timestamp}";

  try {
    const url = `${INSTAGRAM_API_BASE_URL}/${mediaId}/comments?fields=${fields}&access_token=${ACCESS_TOKEN}`;
    const response = await axios.get(url);
    const comments = response.data.data || [];

    // Save each comment in DB (with replies flattened)
    for (const c of comments) {
      await saveInstaComment({
        commentId: c.id,
        mediaId: mediaId,
        parentId: null,
        senderId: c.from?.id || "",
        text: c.text || "",
        mentionedUser: null,
        likeCount: c.like_count || 0,
      });

      if (c.replies?.data?.length) {
        for (const r of c.replies.data) {
          await saveInstaComment({
            commentId: r.id,
            mediaId: mediaId,
            parentId: c.id,
            senderId: r.from?.id || "",
            text: r.text || "",
            mentionedUser: null,
            likeCount: 0,
          });
        }
      }
    }

    res.json({ success: true, data: comments });
  } catch (error) {
    console.error("Error fetching media comments:", error.response?.data || error.message);
    res.status(500).json({
      success: false,
      error: error.response?.data || error.message,
    });
  }
};

/**
 * Get details of a single comment
 */
const getCommentDetails = async (req, res) => {
  const { commentId } = req.params;
  const fields =
    req.query.fields ||
    "id,text,from,media,parent_id,timestamp,like_count";

  try {
    const url = `${INSTAGRAM_API_BASE_URL}/${commentId}?fields=${fields}&access_token=${ACCESS_TOKEN}`;
    const response = await axios.get(url);
    const c = response.data;

    await saveInstaComment({
      commentId: c.id,
      mediaId: c.media?.id || "",
      parentId: c.parent_id || null,
      senderId: c.from?.id || "",
      text: c.text || "",
      mentionedUser: null,
      likeCount: c.like_count || 0,
    });

    res.json({ success: true, data: c });
  } catch (error) {
    console.error("Error fetching comment:", error.response?.data || error.message);
    res.status(500).json({
      success: false,
      error: error.response?.data || error.message,
    });
  }
};

/**
 * Hide / Unhide a Comment
 */
const hideComment = async (req, res) => {
  const { commentId } = req.params;
  const { hide } = req.body;

  if (typeof hide !== "boolean") {
    return res.status(400).json({ success: false, error: "'hide' must be true or false" });
  }

  try {
    const url = `${INSTAGRAM_API_BASE_URL}/${commentId}`;
    const response = await axios.post(
      url,
      { hide },
      { params: { access_token: ACCESS_TOKEN } }
    );

    res.json({
      success: true,
      message: `Comment ${hide ? "hidden" : "unhidden"} successfully`,
      data: response.data,
    });
  } catch (error) {
    const errorMsg = error.response?.data || error.message;
    console.error("Error hiding/unhiding comment:", errorMsg);
    res.status(500).json({ success: false, error: errorMsg });
  }
};

/**
 * Delete a Comment
 */
const deleteComment = async (req, res) => {
  const { commentId } = req.params;

  try {
    const url = `${INSTAGRAM_API_BASE_URL}/${commentId}?access_token=${ACCESS_TOKEN}`;
    const response = await axios.delete(url);

    const deleteQuery = `DELETE FROM insta_comment WHERE commentId = ?`;
    await db.query(deleteQuery, [commentId]);

    res.json({
      success: true,
      message: "Comment deleted successfully",
      data: response.data,
    });
  } catch (error) {
    console.error("Error deleting comment:", error.response?.data || error.message);
    res.status(500).json({
      success: false,
      error: error.response?.data || error.message,
    });
  }
};

/**
 * Reply to a Comment
 */
const replyToComment = async (req, res) => {
  const { commentId } = req.params;
  const { text } = req.body;

  if (!text) {
    return res.status(400).json({ success: false, error: "Reply text is required" });
  }

  try {
    const url = `${INSTAGRAM_API_BASE_URL}/${commentId}/replies?access_token=${ACCESS_TOKEN}`;
    const payload = { message: text };

    const response = await axios.post(url, payload);

    res.json({
      success: true,
      message: "Reply posted successfully",
      data: response.data,
    });
  } catch (error) {
    console.error("Error replying to comment:", error.response?.data || error.message);
    res.status(500).json({
      success: false,
      error: error.response?.data || error.message,
    });
  }
};

module.exports = {
  getCommentsForMedia,  
  getCommentDetails,
  hideComment,
  deleteComment,
  replyToComment,
};
