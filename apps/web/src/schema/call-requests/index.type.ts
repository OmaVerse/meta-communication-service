import { z } from "zod";
import {
  callRequestSchema,
  updateCallRequestSchema,
  callRequestFilterSchema,
  callResponseSchema,
  reassignCallRequestSchema,
  updateCallLogSchema,
} from ".";

export type CallRequest = z.infer<typeof callRequestSchema>;
export type CallRequests = z.infer<typeof callResponseSchema>;
export type UpdateCallRequest = z.infer<typeof updateCallRequestSchema>;
export type UpdateCallLog = z.infer<typeof updateCallLogSchema>;
export type CallRequestFilter = z.infer<typeof callRequestFilterSchema>;
export type ReassignCallRequest = z.infer<typeof reassignCallRequestSchema>;
