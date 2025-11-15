import { CreateUser, User } from "@/schema/auth/index.type";
import { ClientResponse } from "@/schema/response/index.type";
import { parseResponse } from "./response-parser";

export default class AuthService {
  static async createUser(user: CreateUser): Promise<ClientResponse<User>> {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/agent/create-agent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: user.name,
            email: user.email,
            role: user.role,
            imageUrl: user.imageUrl,
          }),
        }
      );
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
          message: "Failed to create user",
          error: "Failed to create user",
          statusCode: 500,
        },
      };
    }
  }

  static async logout(): Promise<ClientResponse<void>> {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });
      return parseResponse<void>(response);
    } catch (error) {
      console.error(error);
      return {
        success: false,
        data: null,
        error: {
          message: "Failed to logout",
          error: "Failed to logout",
          statusCode: 500,
        },
      };
    }
  }
}
