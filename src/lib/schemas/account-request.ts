import { z } from "zod"

/** What the homepage's request form sends. */
export const accountRequestSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name is too long"),
  email: z.string().trim().toLowerCase().max(254, "Email is too long").pipe(z.email("Enter a valid email")),
})
