import type {
  CreateGroup,
  Group,
  Groups,
  GroupUserAction,
  UpdateGroup,
} from "@/schema/group/index.type";
import type { ClientResponse } from "@/schema/response/index.type";
import { parseResponse } from "../response-parser";

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export default class GroupService {
  static async createGroup(group: CreateGroup): Promise<ClientResponse<Group>> {
    try {
      const response = await fetch(`${baseUrl}/api/group`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(group),
      });
      return parseResponse<Group>(response);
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

  static async fetchGroups(): Promise<ClientResponse<Groups>> {
    try {
      const response = await fetch(`${baseUrl}/api/group`);
      return parseResponse<Groups>(response);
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

  static async updateGroup(group: UpdateGroup): Promise<ClientResponse<Group>> {
    try {
      const response = await fetch(`${baseUrl}/api/group/${group.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(group),
      });
      return parseResponse<Group>(response);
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

  static async addUser(user: GroupUserAction): Promise<ClientResponse<void>> {
    try {
      const response = await fetch(`${baseUrl}/api/group/add-agent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(user),
      });
      return parseResponse<void>(response);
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

  static async removeUser(
    user: GroupUserAction
  ): Promise<ClientResponse<void>> {
    try {
      const response = await fetch(`${baseUrl}/api/group/remove-agent`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(user),
      });
      return parseResponse<void>(response);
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

  static async deleteGroup(
    id: string,
    agentId: string
  ): Promise<ClientResponse<void>> {
    try {
      const response = await fetch(
        `${baseUrl}/api/group/${id}?deletedBy=${agentId}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      return parseResponse<void>(response);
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
