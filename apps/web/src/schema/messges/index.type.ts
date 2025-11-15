import z from "zod";
import {
  MessageSchema,
  MessagesResponseSchema,
  SendMessageResponse,
  SendTemplateMessageRequest,
} from "@/schema/messges/index";

export type MessageType = z.infer<typeof MessageSchema>;

export type MessageResponseType = z.infer<typeof MessagesResponseSchema>;

export type SendMessageResponseType = z.infer<typeof SendMessageResponse>;

export type SendTemplateMessageRequestType = z.infer<
  typeof SendTemplateMessageRequest
>;
