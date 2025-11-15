const { Router } = require("express");
const {
  makeCall,
  singleCallStatus,
} = require("../controllers/exotel/exotelSingleCall.js");
const {
  createCampaign,
  campaignStatusCallback,
  campaignCallDetails,
  campaignDeatils,
  campaigns,
  connect2call,
  connect2CallCallback,
  connect2CallRequests,
  connect2CallLogs,
  exotelWebhook,
  exotelPassthru,
  callLogs,
  updateCallLogs,
  triggerDailyFetch,
  handleReassignAgentOutgoing,
  handleCallAvailable
} = require("../controllers/exotel/exotel");
// const {
//   createCallRequest,
//   getCallRequests,
//   updateCallRequest,
//   getFilteredCallRequests,
// } = require("../controllers/exotel/call_request");
const CallRequestController = require("../controllers/exotel/call_request");

const router = Router();
router.post("/exotel/make-call", makeCall);
router.post("/exotel/single-call-status", singleCallStatus);
router.post("/exotel/create-campaign", createCampaign);
router.post("/exotel/campaign-status-callback", campaignStatusCallback);
router.get("/exotel/campaign-call-details/:campaignId", campaignCallDetails);
router.get("/exotel/campaign-details/:campaignId", campaignDeatils);
router.get("/exotel/campaigns", campaigns);
router.post("/exotel/connect2call", connect2call);
router.post("/exotel/connect2call-callback", connect2CallCallback);
router.get("/exotel/connect2call-requests", connect2CallRequests);
router.get("/exotel/connect2call-logs/:callSid", connect2CallLogs);
router.get("/exotel-webhook", exotelWebhook);
router.get("/exotel-passthru", exotelPassthru);
router.get("/exotel/call_logs", callLogs);
router.put("/exotel/call_logs/:id", updateCallLogs);
router.post("/exotel/trigger-daily-fetch", triggerDailyFetch);
router.post("/exotel/call_request", CallRequestController.createCallRequest);
router.get("/exotel/call_request", CallRequestController.getCallRequests);
router.put("/exotel/call_request/:id", CallRequestController.updateCallRequest);
router.post("/exotel/call_request/bulk", CallRequestController.bulkCreateCallRequests);
router.post("/exotel/reassign_agent", handleReassignAgentOutgoing); 
router.put("/exotel/call-available", handleCallAvailable);
router.put('/exotel/call_request/:date/:phoneNumber', CallRequestController.updateCallRequestByDateAndPhone);
module.exports = router;
