import { CreateCallRequest } from "@/schema/call/index.type";
import { ClientResponse } from "@/schema/response/index.type";
import { CreateCallRequestSchema } from "@/schema/call/index";

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export default class MyOperatorService {
  static async connectCall(
    call: CreateCallRequest
  ): Promise<ClientResponse<any>> {
    const validatedCall = CreateCallRequestSchema.safeParse(call);
    if (!validatedCall.success) {
      return {
        success: false,
        data: null,
        error: {
          message: validatedCall.error.errors[0].message,
          error: validatedCall.error.errors[0].message,
          statusCode: 400,
        },
      };
    }

    try {
      const response = await fetch(`${baseUrl}/api/myOperator/connect-call`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          agent_id: call.agent_id,
          fromNumber: call.from,
          toNumber: call.to,
        }),
      });
      const data = await response.json();
      return {
        success: true,
        data,
        error: null,
      };
    } catch (error) {
      console.error(error);
      return {
        success: false,
        data: null,
        error: {
          message: "Failed to connect call via MyOperator",
          error: "Failed to connect call via MyOperator",
          statusCode: 500,
        },
      };
    }
  }
}
