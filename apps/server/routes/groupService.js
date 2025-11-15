const express = require("express");
const {
  createGroup,
  getGroups,
  getGroupById,
  updateGroup,
  deleteGroup,
  addAgentToGroup,
  removeAgentFromGroup,
} = require("../controllers/whatsappMeta/groupService");
const db = require("../db2");

const router = express.Router();

router.post("/", async (req, res) => {
  const { name, description, exotelNumber, whatsappNumber, createdBy } = req.body;
  try {
    const query = `SELECT role from agents where id = $1`;
    const { rows } = await db.query(query, [createdBy]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Agent not found" });
    }
    if (rows[0].role !== "SUPER_ADMIN") {
      return res.status(403).json({ error: "Forbidden" });
    }
    const group = await createGroup({ name, description, exotelNumber, whatsappNumber, createdBy });
    res.status(201).json(group);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const groups = await getGroups();
    res.json(groups);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/remove-agent", async (req, res) => {
  const { groupId, agentId } = req.body;
  try {
    const removed = await removeAgentFromGroup(groupId, agentId);
    if (!removed) {
      return res.status(404).json({ error: "Agent not found in group" });
    }
    res.json(removed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const group = await getGroupById(req.params.id);
    if (!group) return res.status(404).json({ error: "Group not found" });
    res.json(group);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  const { name, description, exotelNumber, whatsappNumber, updatedBy } = req.body;
  try {
    const query = `SELECT role from agents where id = $1`;
    const { rows } = await db.query(query, [updatedBy]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Agent not found" });
    }
    if (rows[0].role !== "SUPER_ADMIN") {
      return res.status(403).json({ error: "Forbidden" });
    }
    const group = await updateGroup(req.params.id, { name, description, exotelNumber, whatsappNumber });
    res.json(group);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  const { deletedBy } = req.query;
  try {
    const query = `SELECT role from agents where id = $1`;
    const { rows } = await db.query(query, [deletedBy]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Agent not found" });
    }
    if (rows[0].role !== "SUPER_ADMIN") {
      return res.status(403).json({ error: "Forbidden" });
    }
    const deleted = await deleteGroup(req.params.id);
    res.json(deleted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/add-agent", async (req, res) => {
  const {groupId, agentId} = req.body;
  try {
    const added = await addAgentToGroup(groupId, agentId);
    res.status(201).json(added);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



module.exports = router;
