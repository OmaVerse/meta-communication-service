import {
  CallRequests,
  CallRequest,
  UpdateCallRequest,
  CallRequestFilter,
  ReassignCallRequest,
  UpdateCallLog,
} from "@/schema/call-requests/index.type";
import {
  Call,
  CallResponse,
  Calls,
  CreateCallRequest,
  CallLogsFilter,
} from "@/schema/call/index.type";
import { ClientResponse } from "@/schema/response/index.type";
import { CreateCallRequestSchema } from "@/schema/call/index";
import {
  reassignCallRequestSchema,
  updateCallLogSchema,
  updateCallRequestSchema,
} from "@/schema/call-requests";
import { parseResponse } from "../response-parser";
import { useUrlBuilder } from "@/hooks";

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export default class CallService {
  static async startCall(
    call: CreateCallRequest
  ): Promise<ClientResponse<Call>> {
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
      const response = await fetch(`${baseUrl}/api/exotel/connect2call`, {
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
          message: "Failed to start call",
          error: "Failed to start call",
          statusCode: 500,
        },
      };
    }
  }

  static async fetchCallStatus(): Promise<ClientResponse<Call>> {
    try {
      const response = await fetch(
        `${baseUrl}/api/exotel/connect2call-requests`
      );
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
          message: "Failed to fetch call status",
          error: "Failed to fetch call status",
          statusCode: 500,
        },
      };
    }
  }

  static async fetchCallLogs(
    query: CallLogsFilter
  ): Promise<ClientResponse<CallResponse>> {
    try {
      const url = useUrlBuilder(`${baseUrl}/api/exotel/call_logs`, query);
      const response = await fetch(url);
      return await parseResponse<CallResponse>(response);
    } catch (error) {
      console.error(error);
      return {
        success: false,
        data: null,
        error: {
          message: "Failed to fetch call logs",
          error: "Failed to fetch call logs",
          statusCode: 500,
        },
      };
    }
  }

  static async fetchCallHistory(phone: string): Promise<ClientResponse<Calls>> {
    try {
      const response = await fetch(
        `${baseUrl}/api/exotel/call_logs?phoneNumber=${phone}`
      );
      const data = await response.json();
      return {
        success: true,
        data: data.callLogs,
        error: null,
      };
    } catch (error) {
      console.error(error);
      return {
        success: false,
        data: null,
        error: {
          message: "Failed to fetch call logs",
          error: "Failed to fetch call logs",
          statusCode: 500,
        },
      };
    }
  }

  static async fetchCallRequest(
    query: CallRequestFilter
  ): Promise<ClientResponse<CallRequests>> {
    try {
      const url = useUrlBuilder(`${baseUrl}/api/exotel/call_request`, query);
      const response = await fetch(url);
      return await parseResponse<CallRequests>(response);
    } catch (error) {
      console.error(error);
      return {
        success: false,
        data: null,
        error: {
          message: "Failed to fetch call requests",
          error: "Failed to fetch call requests",
          statusCode: 500,
        },
      };
    }
  }

  static async updateCallRequest(
    callRequest: UpdateCallRequest
  ): Promise<ClientResponse<CallRequest>> {
    const validatedCallRequest = updateCallRequestSchema.safeParse(callRequest);
    if (!validatedCallRequest.success) {
      return {
        success: false,
        data: null,
        error: {
          message: validatedCallRequest.error.errors[0].message,
          error: validatedCallRequest.error.errors[0].message,
          statusCode: 400,
        },
      };
    }
    try {
      const response = await fetch(
        `${baseUrl}/api/exotel/call_request/${callRequest.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            agentId: callRequest.agent_id,
            remarks: callRequest.remarks,
            status: callRequest.status,
            status2: callRequest.status2,
            status3: callRequest.status3,
            pincode: callRequest.pincode,
          }),
        }
      );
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
          message: "Failed to update call requests",
          error: "Failed to update call requests",
          statusCode: 500,
        },
      };
    }
  }

  static async reassignCall(
    callRequest: ReassignCallRequest
  ): Promise<ClientResponse<void>> {
    const validatedCallRequest =
      reassignCallRequestSchema.safeParse(callRequest);
    if (!validatedCallRequest.success) {
      return {
        success: false,
        data: null,
        error: {
          message: validatedCallRequest.error.errors[0].message,
          error: validatedCallRequest.error.errors[0].message,
          statusCode: 400,
        },
      };
    }
    try {
      const response = await fetch(`${baseUrl}/api/exotel/reassign_agent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(callRequest),
      });
      return await parseResponse<void>(response);
    } catch (error) {
      console.error(error);
      return {
        success: false,
        data: null,
        error: {
          message: "Failed to update call requests",
          error: "Failed to update call requests",
          statusCode: 500,
        },
      };
    }
  }

  static async reassignAgentCalls(
    agentId: string,
    count: number,
    agents: string[]
  ): Promise<ClientResponse<void>> {
    try {
      const response = await fetch(`${baseUrl}/api/agent/agent-absent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ agentId, count, agents }),
      });
      return await parseResponse<void>(response);
    } catch (error) {
      console.error(error);
      return {
        success: false,
        data: null,
        error: {
          message: "Failed to update call requests",
          error: "Failed to update call requests",
          statusCode: 500,
        },
      };
    }
  }

  static async updateCallLogs(
    callLog: UpdateCallLog
  ): Promise<ClientResponse<CallRequest>> {
    const validatedCallRequest = updateCallLogSchema.safeParse(callLog);
    if (!validatedCallRequest.success) {
      return {
        success: false,
        data: null,
        error: {
          message: validatedCallRequest.error.errors[0].message,
          error: validatedCallRequest.error.errors[0].message,
          statusCode: 400,
        },
      };
    }
    try {
      const response = await fetch(
        `${baseUrl}/api/exotel/call_logs/${callLog.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            remarks: callLog.remarks,
            type: callLog.type,
          }),
        }
      );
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
          message: "Failed to update call requests",
          error: "Failed to update call requests",
          statusCode: 500,
        },
      };
    }
  }
}
