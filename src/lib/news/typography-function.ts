import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./typography.server");

export const FONT_CHOICES = [
  "Source Sans 3",
  "Fraunces",
  "Calibri",
  "Arial",
  "Georgia",
  "Times New Roman",
  "Verdana",
  "Tahoma",
  "Trebuchet MS",
  "Garamond",
  "Palatino Linotype",
  "Courier New",
  "Segoe UI",
  "Helvetica",
  "Roboto",
  "Open Sans",
  "Lato",
  "Merriweather",
  "Playfair Display",
  "Inter",
] as const;

export const getTypographyFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).getTypographyFn());

export const getTypographyCssFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).getTypographyCssFn());

export const saveTypographyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: Record<string, any>) => data)
  .handler(async ({ data, context }) =>
    (await server()).saveTypographyFn(context.userId, data),
  );
