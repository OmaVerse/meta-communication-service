import { z } from "zod";
import {
  CreateCallRequestSchema,
  CallResponseSchema,
  callLogsFilterSchema,
  callResponseSchema,
} from "./index";

export type CreateCallRequest = z.infer<typeof CreateCallRequestSchema>;
export type Call = z.infer<typeof CallResponseSchema>;
export type Calls = z.infer<typeof CallResponseSchema>[];
export type CallLogsFilter = z.infer<typeof callLogsFilterSchema>;
export type CallResponse = z.infer<typeof callResponseSchema>;
