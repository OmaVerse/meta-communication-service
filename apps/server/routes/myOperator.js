const { Router } = require("express");
const {
  connectCall,
  callWebhook,
} = require("../controllers/myOperator/operator");
const { addUser } = require("../controllers/myOperator/addUser");
const { deleteUser } = require("../controllers/myOperator/addUser");
const { dynamicIvrWebhook } = require("../controllers/myOperator/dynamicIVR");

const router = Router();

router.post("/myOperator/connect-call", connectCall);
router.post("/myOperator/webhook", callWebhook);
router.post("/myOperator/add-user", addUser);
router.post("/myOperator/delete-user", deleteUser);
router.post("/myOperator/ivr", dynamicIvrWebhook);

module.exports = router;
