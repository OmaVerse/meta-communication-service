import { z } from "zod";

export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  image_url: z.string(),
  role: z.enum(["USER", "AGENT", "ADMIN", "SUPER_ADMIN"]),
  gone: z.enum(["on", "off"]),
  incoming_available: z.enum(["on", "off"]),
  outgoing_available: z.enum(["on", "off"]),
  mobile_number: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const UpdateUserSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  role: z.string().optional(),
  phone_number: z.string().optional(),
});

export const UpdateUpdateResponseSchema = z.object({
  id: z.string(),
  message: z.string(),
});

export const UpdatePhoneSchema = z.object({
  id: z.string(),
  phone: z.string(),
});

export const UsersSchema = z.array(UserSchema);

export const ApplyLeaveSchema = z.object({
  agent_id: z.string(),
  reason: z.string(),
  from: z.string(),
  to: z.string(),
});
