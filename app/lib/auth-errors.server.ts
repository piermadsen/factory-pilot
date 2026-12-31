import type { AuthError } from "@supabase/supabase-js";

const messages: Record<string, string> = {
  invalid_credentials: "That email or password is not right.",
  email_not_confirmed: "Confirm your email address first, then sign in.",
  user_already_exists: "We could not create that account. If you already have one, sign in.",
  weak_password: "Choose a stronger password.",
  email_address_invalid: "Enter a valid email address.",
  over_request_rate_limit: "Too many attempts. Wait a few minutes and try again.",
  over_email_send_rate_limit: "Too many attempts. Wait a few minutes and try again.",
};

/** Returns a safe message for failures the user can act on, and rethrows everything else. */
export function toUserMessage(error: AuthError): string {
  const message = error.code && messages[error.code];
  if (!message) throw error;
  return message;
}
