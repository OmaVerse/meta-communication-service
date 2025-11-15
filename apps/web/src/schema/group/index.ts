import { z } from "zod";

export const GroupAgentSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  mobile_number: z.string(),
  role: z.string(),
});

export const GroupSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  exotel_number: z.string(),
  whatsapp_number: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
  created_by: z.string(),
  agents: z.array(GroupAgentSchema),
});

export const CreateGroupSchema = z.object({
  name: z.string(),
  description: z.string(),
  exotelNumber: z.string(),
  whatsappNumber: z.string(),
  createdBy: z.string(),
});

export const UpdateGroupSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  exotelNumber: z.string(),
  whatsappNumber: z.string(),
  updatedBy: z.string(),
});

export const GroupUserActionSchema = z.object({
  groupId: z.string(),
  agentId: z.string(),
});
