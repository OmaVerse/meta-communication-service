const { Router } = require("express");
const router = Router();

const {handleCreateAgent, handleGetAgent, handleGetAllAgents,handleUpdateAgent, handleDeleteAgent, agentAbsent} = require("../controllers/agent/agent");
const {applyLeave} = require("../controllers/agent/apply_leave");   
router.post("/create-agent", handleCreateAgent);
router.get("/get-agent/:id", handleGetAgent);
router.get("/get-all-agents", handleGetAllAgents)
router.put("/update-agent/:id", handleUpdateAgent);
router.delete("/delete-agent/:id", handleDeleteAgent);
router.post("/agent-absent", agentAbsent);
router.post("/apply-leave", applyLeave);
module.exports = router;

