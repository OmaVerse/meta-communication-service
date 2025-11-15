import { CloseChatSchema, ReassignChatSchema } from "@/schema/chats";
import type {
  AllChatsResponseType,
  CloseChatType,
  ReassignChatType,
  SearchResponseType,
} from "@/schema/chats/index.type";
import type { ClientResponse } from "@/schema/response/index.type";
import { ChatQueryType } from "@/schema/chats/index.type";
import { useUrlBuilder } from "@/hooks";
import { parseResponse } from "../response-parser";

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export default class ChatService {
  static async fetchAllChats(
    query: ChatQueryType
  ): Promise<ClientResponse<AllChatsResponseType>> {
    if (!query.agentId) {
      return {
        success: false,
        error: {
          message: "Agent ID is required",
          error: "Agent ID is required",
          statusCode: 400,
          detail: "Agent ID is required",
        },
        data: null,
      };
    }

    const url =
      query.status === "all"
        ? useUrlBuilder(`${baseUrl}/api/chat`, {
            agent_id: query.agentId,
            startDate: query.from,
            endDate: query.to,
            skip: query.skip,
            limit: query.limit,
          })
        : useUrlBuilder(`${baseUrl}/api/chat`, {
            agent_id: query.agentId,
            status: query.status,
            startDate: query.from,
            endDate: query.to,
            skip: query.skip,
            limit: query.limit,
          });

    try {
      const response = await fetch(url);

      const data = await response.json();

      return {
        success: true,
        data: data.chats,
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

  static async closeChat(
    closeChatType: CloseChatType
  ): Promise<ClientResponse<void>> {
    const validationResult = CloseChatSchema.safeParse(closeChatType);

    if (!validationResult.success) {
      return {
        success: false,
        error: {
          message: validationResult.error.errors[0].message,
          error: validationResult.error.errors[0].message,
          statusCode: 400,
          detail: validationResult.error.errors[0].message,
        },
        data: null,
      };
    }
    try {
      const response = await fetch(`${baseUrl}/api/close-chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phoneNumber: validationResult.data.phoneNumber,
          agentId: validationResult.data.agentId,
        }),
      });

      const data = await response.json();

      return {
        success: true,
        data: data,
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

  static async reassignChat(
    reassignChatType: ReassignChatType
  ): Promise<ClientResponse<void>> {
    const validationResult = ReassignChatSchema.safeParse(reassignChatType);

    if (!validationResult.success) {
      return {
        success: false,
        error: {
          message: validationResult.error.errors[0].message,
          error: validationResult.error.errors[0].message,
          statusCode: 400,
          detail: validationResult.error.errors[0].message,
        },
        data: null,
      };
    }
    try {
      const response = await fetch(`${baseUrl}/api/reassign-agent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phoneNumber: validationResult.data.phoneNumber,
          newAgentId: validationResult.data.newAgentId,
        }),
      });

      const data = await response.json();

      return {
        success: true,
        data: data,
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

  static async searchChats(
    searchQuery: string
  ): Promise<ClientResponse<SearchResponseType>> {
    if (!searchQuery) {
      return {
        success: false,
        error: {
          message: "Search query is required",
          error: "Search query is required",
          statusCode: 400,
          detail: "Search query is required",
        },
        data: null,
      };
    }
    try {
      const response = await fetch(
        `${baseUrl}/api/search?query=${searchQuery}`
      );

      return await parseResponse<SearchResponseType>(response);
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
}
