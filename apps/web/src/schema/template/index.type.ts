import { z } from "zod";
import {
  TemplateResponseSchema,
  TemplateSchema,
  ButtonComponentSchema,
  BodyComponentSchema,
  ButtonsComponentSchema,
  HeaderComponentSchema,
  FooterComponentSchema,
  ComponentSchema,
} from ".";

export type Template = z.infer<typeof TemplateSchema>;

export type TemplateResponse = z.infer<typeof TemplateResponseSchema>;

export type ButtonType = z.infer<typeof ButtonComponentSchema>;

export type BodyComponent = z.infer<typeof BodyComponentSchema>;
export type ButtonsComponent = z.infer<typeof ButtonsComponentSchema>;
export type HeaderComponent = z.infer<typeof HeaderComponentSchema>;
export type FooterComponent = z.infer<typeof FooterComponentSchema>;
export type Component = z.infer<typeof ComponentSchema>;
