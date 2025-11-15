import { z } from "zod";

export const MessageTypeEnum = z.enum([
  "incoming_message",
  "outgoing_template",
  "outgoing_text",
  "outgoing_media",
  "incoming_media",
  "incoming_call",
  "outgoing_call",
  "call_digit_response",
]);

export const MediaTypeEnum = z.enum([
  "Image",
  "text",
  "Text",
  "Audio",
  "Video",
  "Document",
  "image",
  "template",
]);

export const MessageSchema = z.object({
  agent_id: z.string().optional(),
  media_type: MediaTypeEnum.nullable().optional(),
  file_name: z.string().nullable().optional(),
  media_url: z.string().nullable().optional(),
  message: z.string(),
  message_id: z.string().optional(),
  message_delivery_status: z.string().nullable().optional(),
  phone_number: z.string(),
  read_status: z.string().nullable().optional(),
  read_timestamp: z.string().nullable().optional(),
  responded: z.boolean().optional(),
  template_id: z.string().nullable().optional(),
  template_info: z.string().nullable().optional(),
  parent_message_id: z.string().nullable().optional(),
  reaction_emoji: z.string().nullable().optional(),
  timestamp: z
    .object({
      seconds: z.number(),
      nanoseconds: z.number(),
    })
    .optional(),
  type: MessageTypeEnum,
  created_at: z.string(),
});

export const MessagesResponseSchema = z.object({
  messages: z.array(MessageSchema),
  hasMore: z.boolean(),
});

export const SendMessageResponse = z.object({
  success: z.boolean(),
  data: z.object({
    messaging_product: z.string(),
    contacts: z.array(
      z.object({
        input: z.string(),
        wa_id: z.string(),
      })
    ),
    messages: z.array(
      z.object({
        id: z.string(),
      })
    ),
  }),
  messageDocId: z.number(),
  message: z.string(),
});

export const SendTemplateMessageRequest = z.object({
  template_id: z.string(),
  phoneNumber: z.string(),
  fromPhone: z.string(),
  variables: z.array(z.string()).optional(),
  agentId: z.string(),
});
