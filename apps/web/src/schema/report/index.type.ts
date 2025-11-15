import { z } from "zod";
import { ReportResponseSchema, ReportQuerySchema } from ".";

export type ReportResponse = z.infer<typeof ReportResponseSchema>;
export type ReportQuery = z.infer<typeof ReportQuerySchema>;
