import { z } from "zod";

export const ReportQuerySchema = z.object({
  agentId: z.string().optional(),
  groupId: z.string().optional(),
  startDate: z.string(),
  endDate: z.string(),
});

export const ReportResponseSchema = z.object({
  calls: z.object({
    pickup_scheduled: z.number(),
    out_of_ncr: z.number(),
    pickup_already_done: z.number(),
    reassigned: z.number(),
    drop: z.number(),
    enquiry: z.number(),
    "follow up": z.number(),
    "DNP 1": z.number(),
    "DNP 2": z.number(),
    "DNP 3": z.number(),
    "DNP 4": z.number(),
    "DNP 5": z.number(),
    "DNP 6": z.number(),
    completed: z.number(),
    pending: z.number(),
  }),
  chats: z.array(
    z.object({
      date: z.string(),
      open: z.number(),
      assigned: z.number(),
      closed: z.number(),
      delayed: z.number(),
    })
  ),
});
