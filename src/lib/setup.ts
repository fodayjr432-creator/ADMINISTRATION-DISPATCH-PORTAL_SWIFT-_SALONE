import { z } from "zod";

export const setupSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name."),
    email: z.email("Enter a valid email address."),
    password: z
      .string()
      .min(12, "Password must be at least 12 characters.")
      .regex(/[A-Za-z]/, "Password must contain a letter.")
      .regex(/\d/, "Password must contain a digit."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export function buildSetupPayload(
  input: Record<string, unknown>,
): {
  email: string;
  password: string;
  password_confirmation: string;
  full_name: string;
} {
  return {
    email: typeof input.email === "string" ? input.email : "",
    password: typeof input.password === "string" ? input.password : "",
    password_confirmation:
      typeof input.password_confirmation === "string"
        ? input.password_confirmation
        : "",
    full_name: typeof input.full_name === "string" ? input.full_name : "",
  };
}

export function isValidIdempotencyKey(key: string | null): boolean {
  if (!key) return false;
  return (
    key.length <= 160 &&
    ![...key].some((character) => character.charCodeAt(0) < 32)
  );
}

export type SetupStatus = {
  setup_required?: boolean;
  setup_completed?: boolean;
  consistent?: boolean;
  setup_state_available?: boolean;
  setup_in_progress?: boolean;
  attempt_stale?: boolean;
  manual_review_required?: boolean;
};

export type SetupStatusAction =
  | "unavailable"
  | "completed"
  | "manual_review"
  | "in_progress"
  | "ready";

export function classifySetupStatus(status: SetupStatus): SetupStatusAction {
  if (status.setup_completed) {
    return "completed";
  }
  if (
    status.manual_review_required ||
    status.consistent === false ||
    status.setup_state_available === false
  ) {
    return "manual_review";
  }
  if (status.setup_in_progress || status.attempt_stale) {
    return status.setup_in_progress ? "in_progress" : "manual_review";
  }
  if (status.setup_required === false) {
    return "completed";
  }
  if (status.setup_required === true) {
    return "ready";
  }
  return "unavailable";
}
