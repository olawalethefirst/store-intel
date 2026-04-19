import { z } from "zod";

export const signInSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().trim().min(1, "Enter your password."),
});

export type SignInFormValues = z.infer<typeof signInSchema>;
