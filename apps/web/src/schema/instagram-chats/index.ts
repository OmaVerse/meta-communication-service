import { z } from "zod";

export const AllChatsSchema = z.object({
  agentId: z.string().optional(),
  status: z.string().optional(),
  unsername: z.string(),
  last_message: z.string(),
  last_updated_at: z.string(),
  match_count: z.number().optional(),
});

export const AllChatsResponseSchema = z.array(AllChatsSchema);

export const SearchResponseSchema = z.object({
  results: z.array(AllChatsSchema),
});

export const CloseChatSchema = z.object({
  username: z.string(),
  agentId: z.string(),
});

export const ReassignChatSchema = z.object({
  username: z.string(),
  newAgentId: z.string(),
});

export const chatQuerySchema = z.object({
  agentId: z.string().optional(),
  status: z.string().optional(),
  from: z.string().optional(),
  search: z.string().optional(),
  to: z.string().optional(),
  skip: z.number().optional(),
  limit: z.number().optional(),
});
