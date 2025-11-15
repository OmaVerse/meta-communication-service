import type { ClientResponse } from "@/schema/response/index.type";
import type { PickupsResponse } from "@/schema/pickup/index.type";
import { parseResponse } from "./response-parser";

export default class PickupService {
  static async fetchPickupsByMobile(
    mobile: string
  ): Promise<ClientResponse<PickupsResponse>> {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/pickup/mobile/${mobile}`
      );
      return parseResponse<PickupsResponse>(response);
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
