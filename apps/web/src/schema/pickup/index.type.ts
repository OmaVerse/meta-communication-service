import { z } from "zod";
import { PickupsResponseSchema } from "./index";

export type PickupsResponse = z.infer<typeof PickupsResponseSchema>[];

export type Pickup = z.infer<typeof PickupsResponseSchema>;
