const express = require("express");
const router = express.Router();

const { generateReport } = require("../controllers/report/report");

router.get("/report", generateReport);

module.exports = router;

