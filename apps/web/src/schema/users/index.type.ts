import { z } from "zod";
import {
  UsersSchema,
  UserSchema,
  UpdateUserSchema,
  UpdateUpdateResponseSchema,
  UpdatePhoneSchema,
  ApplyLeaveSchema,
} from "@/schema/users/index";

export type User = z.infer<typeof UserSchema>;

export type Users = z.infer<typeof UsersSchema>;

export type UpdateUserType = z.infer<typeof UpdateUserSchema>;

export type UpdateResponseType = z.infer<typeof UpdateUpdateResponseSchema>;

export type UpdatePhoneType = z.infer<typeof UpdatePhoneSchema>;

export type ApplyLeaveType = z.infer<typeof ApplyLeaveSchema>;
