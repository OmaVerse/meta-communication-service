import { ClientResponse } from "@/schema/response/index.type";
import {
  Users,
  UpdateUserType,
  UpdatePhoneType,
  UpdateResponseType,
  User,
  ApplyLeaveType,
} from "@/schema/users/index.type";
import {
  ApplyLeaveSchema,
  UpdatePhoneSchema,
  UpdateUserSchema,
} from "@/schema/users";
import { parseResponse } from "./response-parser";

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export default class UserService {
  static async getUsers(): Promise<ClientResponse<Users>> {
    try {
      const response = await fetch(`${baseUrl}/api/agent/get-all-agents`);
      const data = await response.json();

      return {
        success: true,
        data: data.agents,
        error: null,
      };
    } catch (error) {
      console.error(error);
      return {
        success: false,
        data: null,
        error: {
          message: "Failed to get user",
          error: "Failed to get user",
          statusCode: 500,
        },
      };
    }
  }

  static async updateUser(
    user: UpdateUserType
  ): Promise<ClientResponse<UpdateResponseType>> {
    const parsed = UpdateUserSchema.safeParse(user);
    if (!parsed.success) {
      return {
        success: false,
        error: {
          message: "Invalid data",
          error: "Invalid data",
          statusCode: 400,
        },
        data: null,
      };
    }
    try {
      const response = await fetch(
        `${baseUrl}/api/agent/update-agent/${user.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: user.name,
            role: user.role,
            phone: user.phone_number,
          }),
        }
      );
      return await parseResponse<UpdateResponseType>(response);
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

  static async addPhone(
    user: UpdatePhoneType
  ): Promise<ClientResponse<UpdateResponseType>> {
    const parsed = UpdatePhoneSchema.safeParse(user);
    if (!parsed.success) {
      return {
        success: false,
        error: {
          message: "Invalid data",
          error: "Invalid data",
          statusCode: 400,
        },
        data: null,
      };
    }
    try {
      const response = await fetch(
        `${baseUrl}/api/agent/update-agent/${user.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            phone: user.phone,
          }),
        }
      );
      const data = await response.json();
      return {
        success: true,
        data: {
          id: user.id,
          message: `Phone number added successfully`,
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

  static async getUser(id: string): Promise<ClientResponse<User>> {
    if (!id) {
      return {
        success: false,
        error: {
          message: "User ID is required",
          error: "User ID is required",
          statusCode: 400,
        },
        data: null,
      };
    }
    try {
      const response = await fetch(`${baseUrl}/api/agent/get-agent/${id}`);
      const data = await response.json();

      return {
        success: true,
        data: data.agent,
        error: null,
      };
    } catch (error) {
      console.error(error);
      return {
        success: false,
        data: null,
        error: {
          message: "Failed to get user",
          error: "Failed to get user",
          statusCode: 500,
        },
      };
    }
  }

  static async deleteUser(id: string): Promise<ClientResponse<void>> {
    try {
      const response = await fetch(`${baseUrl}/api/agent/delete-agent/${id}`, {
        method: "DELETE",
      });
      return await parseResponse<void>(response);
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

  static async updateChatAvailable(
    agentId: string,
    gone: "on" | "off"
  ): Promise<ClientResponse<void>> {
    try {
      const response = await fetch(`${baseUrl}/api/agent/chat-available`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          agent_id: agentId,
          gone,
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

  static async updateCallsAvailable(
    agentId: string,
    incoming_available: "on" | "off",
    outgoing_available: "on" | "off"
  ): Promise<ClientResponse<void>> {
    try {
      const response = await fetch(`${baseUrl}/api/exotel/call-available`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          agent_id: agentId,
          incoming_available,
          outgoing_available,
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

  static async applyLeave(
    applyLeave: ApplyLeaveType
  ): Promise<ClientResponse<void>> {
    const validationResult = ApplyLeaveSchema.safeParse(applyLeave);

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
      const response = await fetch(`${baseUrl}/api/agent/apply-leave`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          agentId: applyLeave.agent_id,
          reason: applyLeave.reason,
          from: applyLeave.from,
          to: applyLeave.to,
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
}
