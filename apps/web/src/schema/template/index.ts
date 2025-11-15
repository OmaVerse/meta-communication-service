import { z } from "zod";

export const BodyComponentSchema = z.object({
  text: z.string(),
  type: z.literal("BODY"),
  example: z
    .object({
      body_text: z.array(z.array(z.string())).optional(),
    })
    .optional(),
});

export const ButtonComponentSchema = z.object({
  text: z.string(),
  type: z.enum(["QUICK_REPLY", "PHONE_NUMBER", "URL"]),
  phone_number: z.string().optional(),
  url: z.string().optional(),
});

export const ButtonsComponentSchema = z.object({
  type: z.literal("BUTTONS"),
  buttons: z.array(ButtonComponentSchema),
});

export const HeaderComponentSchema = z.object({
  text: z.string().optional(),
  type: z.literal("HEADER"),
  format: z.string().optional(),
});

export const FooterComponentSchema = z.object({
  text: z.string(),
  type: z.literal("FOOTER"),
});

export const ComponentSchema = z.union([
  BodyComponentSchema,
  ButtonsComponentSchema,
  HeaderComponentSchema,
  FooterComponentSchema,
]);

export const TemplateSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: z.string(),
  category: z.string(),
  language: z.string(),
  components: z.array(ComponentSchema),
  sub_category: z.string(),
  parameter_format: z.string(),
});

export const TemplateResponseSchema = z.array(TemplateSchema);
