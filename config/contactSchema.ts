import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().max(100),
  // Optional: visitors leave an address only if they want a reply.
  email: z
    .string()
    .trim()
    .max(254)
    .refine((value) => value === "" || z.email().safeParse(value).success, "Please enter a valid email address."),
  message: z.string().trim().min(10, "Please write at least 10 characters.").max(5000),
  turnstileToken: z.string().min(1, "Please complete the verification."),
});

export type ContactFormData = z.infer<typeof contactSchema>;
