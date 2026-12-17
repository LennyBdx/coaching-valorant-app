"use server";

import { closeAdminSession, openAdminSession } from "@/lib/admin-session";

/** Checks the admin code and, when it is right, lets this browser write through the API. */
export async function validateAdminCode(code: string): Promise<boolean> {
  const correct = process.env.ADMIN_CODE;
  if (!correct) return false;
  const valid = code.trim() === correct.trim();
  if (valid) openAdminSession();
  return valid;
}

export async function leaveAdmin(): Promise<void> {
  closeAdminSession();
}
