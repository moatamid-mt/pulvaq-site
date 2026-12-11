import { z } from "zod";

function normalizeDomain(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    .split("?")[0]
    .split("#")[0]
    .trim();
}

const DOMAIN_REGEX =
  /^(localhost(:\d{1,5})?|([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,})$/;

export const stepInfoSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(1, "Please enter a business name."),
  websiteDomain: z
    .string()
    .trim()
    .min(1, "Please enter your website domain.")
    .transform(normalizeDomain)
    .refine((val) => DOMAIN_REGEX.test(val), {
      message: "Please enter a valid domain (e.g. yoursite.com).",
    }),
  notificationEmail: z
    .string()
    .trim()
    .min(1, "Please enter an email address.")
    .email("Please enter a valid email address."),
  offerSummary: z
    .string()
    .trim(),
});

export type StepInfoData = z.infer<typeof stepInfoSchema>;