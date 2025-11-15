import { storage } from "@/lib/firebase";
import {
  SendMessageResponse,
  SendTemplateMessageRequest,
} from "@/schema/messges";
import type {
  MessageResponseType,
  SendMessageResponseType,
  SendTemplateMessageRequestType,
} from "@/schema/messges/index.type";
import type { ClientResponse } from "@/schema/response/index.type";
import { TemplateResponse } from "@/schema/template/index.type";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { parseResponse } from "../response-parser";

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export default class MessageService {
  static async fetchMessages(
    fromPhone: string,
    phoneNumber: string,
    skip = 0,
    limit = 50
  ): Promise<ClientResponse<MessageResponseType>> {
    try {
      const response = await fetch(
        `${baseUrl}/api/message?phoneNumber=${phoneNumber}&skip=${skip}&limit=${limit}&fromPhone=${fromPhone}`
      );

      const data = await response.json();

      return {
        success: true,
        data: {
          messages: data.messages.reverse(),
          hasMore: data.count >= 50,
        },
        error: null,
      };
    } catch (error) {
      let errorMsg = "Internal Server Error";
      if (error instanceof Error) {
        errorMsg = error.message;
      }

      return {
        success: false,
        error: {
          message: errorMsg,
          error: errorMsg,
          statusCode: 500,
        },
        data: null,
      };
    }
  }

  static async fetchTemplates(): Promise<ClientResponse<TemplateResponse>> {
    try {
      const response = await fetch(`${baseUrl}/api/wa/get-templates`);

      const data = await response.json();

      return {
        success: true,
        data: data.data,
        error: null,
      };
    } catch (error) {
      return {
        success: false,
        error: {
          message: "Failed to fetch templates",
          error: "Failed to fetch templates",
          statusCode: 500,
        },
        data: null,
      };
    }
  }

  static async sendMessage(
    fromPhone: string,
    phoneNumber: string,
    text: string,
    agentId: string,
    replyTo?: string
  ): Promise<ClientResponse<SendMessageResponseType>> {
    try {
      const response = await fetch(`${baseUrl}/api/wa/send-text`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fromPhone,
          phoneNumber,
          text,
          agentId,
          ...(replyTo && { replyToMessageId: replyTo }),
        }),
      });

      return await parseResponse<SendMessageResponseType>(response);
    } catch (error) {
      return {
        success: false,
        error: {
          message: "Failed to send message",
          error: "Failed to send message",
          statusCode: 500,
        },
        data: null,
      };
    }
  }

  static async sendImage(
    fromPhone: string,
    phoneNumber: string,
    image: File,
    caption: string,
    agentId: string,
    replyTo?: string
  ): Promise<ClientResponse<SendMessageResponseType>> {
    const url = await this.uploadImage(image);
    try {
      const response = await fetch(`${baseUrl}/api/wa/send-image`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fromPhone,
          phoneNumber,
          imageUrl: url,
          caption: caption || "",
          agentId,
          ...(replyTo && { replyToMessageId: replyTo }),
        }),
      });

      return await parseResponse<SendMessageResponseType>(response);
    } catch (error) {
      return {
        success: false,
        error: {
          message: "Failed to send image",
          error: "Failed to send image",
          statusCode: 500,
        },
        data: null,
      };
    }
  }

  static async sendTemplateMessage(
    request: SendTemplateMessageRequestType
  ): Promise<ClientResponse<SendMessageResponseType>> {
    const parsed = SendTemplateMessageRequest.safeParse(request);
    if (!parsed.success) {
      return {
        success: false,
        error: {
          message: parsed.error.errors[0].message,
          error: parsed.error.errors[0].message,
          statusCode: 400,
          detail: parsed.error.errors[0].message,
        },
        data: null,
      };
    }
    try {
      const response = await fetch(`${baseUrl}/api/wa/send-template`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
      });

      return await parseResponse<SendMessageResponseType>(response);
    } catch (error) {
      return {
        success: false,
        error: {
          message: "Failed to send template message",
          error: "Failed to send template message",
          statusCode: 500,
        },
        data: null,
      };
    }
  }

  static async sendReaction(
    fromPhone: string,
    phoneNumber: string,
    emoji: string,
    agentId: string,
    messageId: string
  ): Promise<ClientResponse<SendMessageResponseType>> {
    try {
      const response = await fetch(`${baseUrl}/api/wa/send-reaction`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fromPhone,
          phoneNumber,
          emoji,
          agentId,
          messageId,
        }),
      });

      return await parseResponse<SendMessageResponseType>(response);
    } catch (error) {
      return {
        success: false,
        error: {
          message: "Failed to send reaction",
          error: "Failed to send reaction",
          statusCode: 500,
        },
        data: null,
      };
    }
  }

  static async uploadImage(file: File): Promise<string> {
    const storageRef = ref(
      storage,
      `interakt-chats/${Date.now()}_${file.name}`
    );
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    return url;
  }
}
