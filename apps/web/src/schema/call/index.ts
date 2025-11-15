import { z } from "zod";

export const CreateCallRequestSchema = z.object({
  agent_id: z.string(),
  from: z.string(),
  to: z.string(),
});

export const CallResponseSchema = z.object({
  type: z.string(),
  id: z.number(),
  sid: z.string(),
  from_number: z.string(),
  to_number: z.string(),
  status: z.string(),
  agent_id: z.string().nullable().optional(),
  remarks: z.string().nullable().optional(),
  direction: z.string(),
  duration: z.number(),
  recording_url: z.string().nullable().optional(),
  recording_sid: z.string().nullable().optional(),
  recording_duration: z.number().optional(),
  start_time: z.string(),
  end_time: z.string().nullable().optional(),
  price: z.string().nullable().optional(),
  answered_by: z.string().nullable().optional(),
  hangup_cause: z.string().nullable().optional(),
  error_code: z.string().nullable().optional(),
  error_message: z.string().nullable().optional(),
  created_at: z.string(),
});

export const callLogsFilterSchema = z.object({
  status: z.string().optional(),
  type: z.string().optional(),
  direction: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  skip: z.number().optional(),
  limit: z.number().optional(),
  phoneNumber: z.string().optional(),
});

export const callResponseSchema = z.object({
  callLogs: z.array(CallResponseSchema),
  count: z.number(),
});
