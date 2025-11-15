import { z } from "zod";

export const callRequestSchema = z.object({
  id: z.number(),
  phone_number: z.string(),
  type: z.string(),
  status: z.string(),
  status2: z.string(),
  status3: z.string(),
  time: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
  agent_id: z.string().nullable(),
  reason: z.string().nullable(),
  remarks: z.string().nullable(),
  user_id: z.string(),
  name: z.string(),
  date: z.string().nullable(),
  age: z.string().nullable(),
  area: z.string().nullable(),
  pincode: z.string().nullable(),
  pickup_id: z.string().nullable(),
});

export const updateCallRequestSchema = z.object({
  id: z.number(),
  agent_id: z.string().nullable().optional(),
  remarks: z.string().nullable().optional(),
  status: z.string().nullable().optional(),
  status2: z.string().nullable().optional(),
  status3: z.string().nullable().optional(),
  pincode: z.string().nullable().optional(),
});

export const updateCallLogSchema = z.object({
  id: z.number(),
  remarks: z.string().nullable().optional(),
  type: z.string(),
});

export const callRequestFilterSchema = z.object({
  status: z.string().optional(),
  status2: z.string().optional(),
  status3: z.string().optional(),
  type: z.string().optional(),
  agentId: z.string().optional(),
  area: z.array(z.string()).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  skip: z.number().optional(),
  limit: z.number().optional(),
  phoneNumber: z.string().optional(),
});

export const callResponseSchema = z.object({
  data: z.array(callRequestSchema),
  total: z.number(),
});

export const reassignCallRequestSchema = z.object({
  newAgentId: z.string(),
  phoneNumbers: z.array(z.string()),
});
