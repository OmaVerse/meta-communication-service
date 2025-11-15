import { z } from "zod";

export const createUserSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters long"),
  email: z.string().email("Invalid email"),
  imageUrl: z.string().url("Invalid image URL"),
  role: z.enum(["USER", "AGENT", "ADMIN", "SUPER_ADMIN"]),
  mobile_number: z
    .string()
    .min(10, "Phone number must be at least 10 characters long"),
});

export const createResponseSchema = createUserSchema.extend({
  id: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
