import { z } from "zod";
import {
  GroupSchema,
  CreateGroupSchema,
  GroupUserActionSchema,
  GroupAgentSchema,
  UpdateGroupSchema,
} from ".";

export type Group = z.infer<typeof GroupSchema>;
export type Groups = z.infer<typeof GroupSchema>[];
export type GroupAgent = z.infer<typeof GroupAgentSchema>;
export type CreateGroup = z.infer<typeof CreateGroupSchema>;
export type UpdateGroup = z.infer<typeof UpdateGroupSchema>;
export type GroupUserAction = z.infer<typeof GroupUserActionSchema>;
