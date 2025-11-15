import { z } from "zod";
import { createUserSchema, createResponseSchema } from "./index";

export type CreateUser = z.infer<typeof createUserSchema>;
export type User = z.infer<typeof createResponseSchema>;
