import { ReportQuerySchema } from "@/schema/report";
import { ReportResponse, ReportQuery } from "@/schema/report/index.type";
import type { ClientResponse } from "@/schema/response/index.type";
import { useUrlBuilder } from "@/hooks";

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export default class ReportService {
  static async getReport(
    query: ReportQuery
  ): Promise<ClientResponse<ReportResponse>> {
    const validationResult = ReportQuerySchema.safeParse(query);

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
    const url = useUrlBuilder(`${baseUrl}/api/report`, query);
    try {
      const response = await fetch(url);
      const data = await response.json();

      return {
        success: true,
        data: data.data,
        error: null,
      };
    } catch (error) {
      console.error(error);
      return {
        success: false,
        data: null,
        error: {
          message: "Failed to fetch report",
          error: "Failed to fetch report",
          statusCode: 500,
        },
      };
    }
  }
}
