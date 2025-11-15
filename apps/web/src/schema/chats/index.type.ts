import { z } from "zod";

import {
  AllChatsResponseSchema,
  AllChatsSchema,
  SearchResponseSchema,
  CloseChatSchema,
  ReassignChatSchema,
  chatQuerySchema,
} from "./index";

export type AllChatsType = z.infer<typeof AllChatsSchema>;

export type AllChatsResponseType = z.infer<typeof AllChatsResponseSchema>;

export type SearchResponseType = z.infer<typeof SearchResponseSchema>;

export type CloseChatType = z.infer<typeof CloseChatSchema>;

export type ReassignChatType = z.infer<typeof ReassignChatSchema>;

export type ChatQueryType = z.infer<typeof chatQuerySchema>;
